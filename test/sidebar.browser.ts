import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	DESKTOP,
	ids,
	type OpenedPage,
	openPage,
	owner,
	PHONE,
	person,
	TEST_MODEL_PROVIDER,
	testModelProvider,
} from "@earendil-works/pi-roam/v1/testing";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const plugins = [ROOT, TEST_MODEL_PROVIDER];
const PLUGINS = "/?app=pi.chrome.plugins";
const RAIL = "[data-coding-sidebar]";
const DOCK = "[data-tuning-sidebar]";
const PANEL = "[data-chrome-plugins-app]";
const LIST = "[data-chrome-plugins]";
const SETTINGS = "[data-coding-pi-settings]";
const SETTING = "[data-tuning-setting]";
const LINK = "[data-chrome-plugins-row]";
const shown = (selector: string) => `document.querySelector('${selector}')?.getClientRects().length > 0`;

async function makeSession(page: OpenedPage) {
	const pi = await page.server.host.root(async (root) => (await root.get(Things, {})).pi({}, root), ctx);
	const provider = await testModelProvider(page.server, { workspace: pi, by: page.as, script: ["Ready."] }, ctx);
	const model = { provider, model: ids.model("faux-1"), thinking: "off" } as const;
	return page.server.host.root(async (root) => {
		const made = await makeWorkspace(
			await root.get(Things, {}),
			SessionWorkspace,
			{ workspace: pi, name: "My session", input: { model }, by: { kind: "person", person: page.as.person } },
			root,
		);
		return made.workspace;
	}, ctx);
}

async function language(page: OpenedPage, value: string) {
	const client = await page.server.client(page.as, ctx);
	await client.root(
		async (root) => (await root.get(MyPreferences, { key: "pi.chrome.language" })).set({ version: 1, value }, root),
		ctx,
	);
}

test(
	"Plugins keeps the live desktop rail, its width, collapse state and session links",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const session = await makeSession(page);
			await page.open(`/?app=pi.coding.app`);
			await b.wait(shown(SETTINGS));
			await b.drag("[data-coding-splitter]", 361, 245);
			const before = await b.box(RAIL);
			assert.ok(before.width > 330);
			await b.click(SETTINGS);
			await b.wait(shown(LINK));
			await b.click(LINK);
			await b.wait(shown(LIST));
			await b.wait(shown(`${DOCK} [data-coding-row="${session}"]`));
			const side = await b.box(RAIL);
			assert.equal(side.width, before.width);
			assert.equal(side.x, 0);
			assert.equal((await b.box(PANEL)).x, side.width);
			assert.equal(await b.evaluate(`document.querySelectorAll('${RAIL}').length`), 1);
			assert.ok(await b.evaluate(`!document.querySelector('[data-coding-start], [data-coding-session]')`));
			if (process.env.TUNING_SHOT) await b.screenshot(process.env.TUNING_SHOT);
			const scroller = `document.querySelector('main[data-command-scope="main"]')`;
			await b.evaluate(`${scroller}.scrollTop=1500`);
			await b.wait(`${scroller}.scrollTop > 1000`);
			assert.deepEqual(await b.box(RAIL), side);
			await b.click('a[href*="/plugin/edikabe.tuning"]');
			await b.wait(shown("[data-chrome-plugin-view]"));
			assert.equal((await b.box(RAIL)).width, before.width);
			await b.click("[data-coding-rail-collapse]");
			await b.wait(shown(`${RAIL}[data-collapsed]`));
			assert.ok((await b.box(RAIL)).width < 110);
			await b.back();
			await b.wait(shown(LIST));
			await b.click("[data-coding-rail-collapse]");
			await b.wait(shown(`${RAIL}:not([data-collapsed])`));
			await b.click(`[data-coding-row="${session}"]`);
			await b.wait(shown(`[data-coding-session="${session}"]`));
			assert.equal((await b.box(RAIL)).width, before.width);
			assert.ok(await b.evaluate(`!document.querySelector('${DOCK},${PANEL}')`));
			await b.back();
			await b.wait(shown(`${DOCK} ${RAIL}`));
			await b.click("[data-coding-inbox-entry]");
			await b.wait(shown("[data-coding-inbox]"));
			await b.back();
			await b.wait(shown(`${DOCK} ${RAIL}`));
			await b.click("[data-coding-new]");
			await b.wait(shown("[data-coding-start]"));
			assert.ok(await b.evaluate(`!document.querySelector('${DOCK}')`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"device setting follows the language and survives reload; phone stays unchanged",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await page.open(PLUGINS);
			await b.wait(shown(`${DOCK} ${RAIL}`));
			await b.size(PHONE);
			await b.wait(`!document.querySelector('${DOCK}')`);
			await b.wait(shown(LIST));
			assert.equal((await b.box(PANEL)).x, 0);
			await b.size(DESKTOP);
			await b.wait(shown(`${DOCK} ${RAIL}`));
			await b.click(SETTINGS);
			await b.wait(shown(SETTING));
			await language(page, "en");
			await b.wait(`document.querySelector('${SETTING}').closest('label').textContent.includes('Keep the sidebar')`);
			await language(page, "fr");
			await b.wait(
				`document.querySelector('${SETTING}').closest('label').textContent.includes('Garder la barre latérale')`,
			);
			await b.click(SETTING);
			await b.click(LINK);
			await b.wait(shown(LIST));
			assert.ok(await b.evaluate(`!document.querySelector('${DOCK}')`));
			await b.reload();
			await b.wait(shown(LIST));
			assert.ok(await b.evaluate(`!document.querySelector('${DOCK}')`));
			assert.equal((await b.box(PANEL)).x, 0);
			await b.back();
			await b.wait(shown(SETTING));
			await b.click(SETTING);
			await b.click(LINK);
			await b.wait(shown(`${DOCK} ${RAIL}`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test("non-owner gets no sidebar on a direct Plugins URL", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins, as: (server, context) => person(server, { name: "Guest" }, context), viewport: DESKTOP },
		ctx,
	);
	try {
		await page.open(PLUGINS);
		await page.browser.wait(`document.querySelector('[data-frame="app"] main')?.innerText.trim().length > 0`);
		assert.ok(await page.browser.evaluate(`!document.querySelector('${DOCK},${PANEL},${RAIL}')`));
		assert.deepEqual(page.browser.errors, []);
	} finally {
		await page.close(ctx);
	}
});

test("Plugins still works without Coding", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins: [ROOT], leaveOut: ["coding"], as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		await page.open(PLUGINS);
		await b.wait(shown(LIST));
		assert.ok(await b.evaluate(`!document.querySelector('${DOCK}')`));
		assert.equal((await b.box(PANEL)).x, 0);
		await b.click('a[href*="/plugin/edikabe.tuning"]');
		await b.wait(shown("[data-chrome-plugin-view]"));
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});

test("unexpected Plugins markup keeps the native page full width", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: PHONE }, ctx);
	const b = page.browser;
	try {
		await page.open(PLUGINS);
		await b.wait(shown(LIST));
		await b.evaluate(`document.querySelector('${PANEL}').removeAttribute('data-chrome-plugins-app')`);
		await b.size(DESKTOP);
		await b.wait("matchMedia('(width >= 48rem)').matches");
		assert.ok(await b.evaluate(`!document.querySelector('${DOCK}')`));
		assert.equal(await b.evaluate(`document.querySelector('${LIST}').parentElement.getBoundingClientRect().x`), 0);
		await b.click('a[href*="/plugin/edikabe.tuning"]');
		await b.wait(shown("[data-chrome-plugin-view]"));
		assert.deepEqual(b.errors, []);
	} finally {
		await page.close(ctx);
	}
});
