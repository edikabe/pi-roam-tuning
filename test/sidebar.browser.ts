import assert from "node:assert/strict";
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, Workspace } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { DocumentKind, DocumentView } from "@earendil-works/pi-roam/v1/markdown-documents";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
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

import { Sample } from "./fixture/contract.ts";

// Test the folder source like production: contracts belong to the host, not the plugin's dev dependencies.
let ROOT: string;
const plugins = [TEST_MODEL_PROVIDER];
// Tuning has no npm runtime dependencies. Stage only the plugin; a development manifest change
// would require a full npm install and global Apply instead of a targeted Check again.
const sourceOnly = (path: string) =>
	![".git", "node_modules", "test", "package.json", "package-lock.json"].includes(basename(path));
before(async () => {
	ROOT = await mkdtemp(join(tmpdir(), "tuning-page-"));
	await cp(join(import.meta.dirname, ".."), ROOT, {
		recursive: true,
		filter: sourceOnly,
	});
	plugins.push(ROOT);
});
after(async () => {
	if (ROOT) await rm(ROOT, { recursive: true, force: true });
});
const PLUGINS = "/?app=pi.chrome.plugins";
const ME = "/?app=pi.coding.app&modal=pi.chrome.me/tuning";
const PANEL_READY = "[data-tuning-panel]";
const SHORTCUTS = "[data-tuning-dock]";
const MANAGE = "[data-tuning-manage]";
const PLUGIN_LINK = '[data-tuning-link="pi.chrome.plugins"]';
const RAIL = "[data-coding-sidebar]";
const SIDEBAR = "[data-tuning-sidebar]";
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

const HOME = "/?app=pi.home.app";
const MAIN = '[data-frame] > main[data-command-scope="main"]';
async function checkSidebar(page: OpenedPage) {
	const b = page.browser;
	await b.wait(shown(`${SIDEBAR} ${RAIL}`));
	const side = await b.box(RAIL);
	const main = await b.box(MAIN);
	assert.equal(side.x, 0);
	assert.equal(main.x, side.width);
	assert.equal(side.height, main.height);
	assert.equal(side.y, main.y);
	assert.equal(main.x + main.width, await b.evaluate("innerWidth"));
	assert.equal(await b.evaluate(`document.querySelectorAll('${RAIL}').length`), 1);
	assert.ok(
		await b.evaluate(`!document.querySelector('${SIDEBAR} [data-composer], ${SIDEBAR} [data-coding-session]')`),
	);
	return side;
}

test(
	"Home keeps one sidebar across apps; changing the option restores the native layout immediately",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const session = await makeSession(page);
			await page.open(HOME);
			await b.wait(shown("[data-home-view]"));
			const initial = await checkSidebar(page);
			assert.equal((await b.box("[data-home-view]")).x, initial.width);
			await b.drag("[data-coding-splitter]", 350, 240);
			const resized = await checkSidebar(page);
			assert.ok(resized.width > initial.width);
			await b.evaluate(`window.testRail=document.querySelector('${RAIL}');true`);
			await b.click(PLUGIN_LINK);
			await b.wait(shown(LIST));
			assert.deepEqual(await checkSidebar(page), resized);
			assert.equal(await b.evaluate(`window.testRail===document.querySelector('${RAIL}')`), true);
			await b.back();
			await b.wait(shown("[data-home-view]"));
			await b.click(MANAGE);
			await b.click(SETTING);
			await b.wait(`!document.querySelector('${SIDEBAR}')`);
			assert.equal((await b.box(MAIN)).x, 0);
			await b.reload();
			await b.wait(shown(`${SETTING}[aria-checked="false"]`));
			assert.equal((await b.box(MAIN)).x, 0);
			await b.click(SETTING);
			await b.click("[data-me-close]");
			assert.deepEqual(await checkSidebar(page), resized);
			await b.size(PHONE);
			await b.wait(`!document.querySelector('${SIDEBAR}')`);
			assert.equal((await b.box(MAIN)).x, 0);
			await b.size(DESKTOP);
			await b.click(`[data-coding-row="${session}"]`);
			await b.wait(shown(`[data-coding-session="${session}"]`));
			assert.equal(await b.evaluate(`document.querySelectorAll('${RAIL}').length`), 1);
			assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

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
			await b.wait(shown(`${SIDEBAR} [data-coding-row="${session}"]`));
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
			assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR},${PANEL}')`));
			await b.back();
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
			await b.click("[data-coding-inbox-entry]");
			await b.wait(shown("[data-coding-inbox]"));
			await b.back();
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
			await b.click("[data-coding-new]");
			await b.wait(shown("[data-coding-start]"));
			assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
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
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
			await b.size(PHONE);
			await b.wait(`!document.querySelector('${SIDEBAR}')`);
			await b.wait(shown(LIST));
			assert.equal((await b.box(PANEL)).x, 0);
			await b.size(DESKTOP);
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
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
			assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
			await b.reload();
			await b.wait(shown(LIST));
			assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
			assert.equal((await b.box(PANEL)).x, 0);
			await b.back();
			await b.wait(shown(SETTING));
			await b.click(SETTING);
			await b.click(LINK);
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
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
		assert.ok(await page.browser.evaluate(`!document.querySelector('${SIDEBAR},${PANEL},${RAIL}')`));
		await page.open(HOME);
		await page.browser.wait(shown("[data-home-view]"));
		assert.ok(await page.browser.evaluate(`!document.querySelector('${SIDEBAR},${RAIL}')`));
		await commandMenu(page, "");
		assert.ok(await page.browser.evaluate(`!document.querySelector('[data-command-more^="edikabe.tuning."]')`));
		await page.browser.escape();
		await page.open(ME);
		await page.browser.wait(shown(PANEL_READY));
		assert.ok(
			await page.browser.evaluate(
				`!document.querySelector('${SETTING}, [data-tuning-commands], ${PLUGIN_LINK}, option[value="app:pi.chrome.plugins"]')`,
			),
		);
		assert.deepEqual(page.browser.errors, []);
	} finally {
		await page.close(ctx);
	}
});

test("Plugins still works without Coding", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins: [ROOT], as: owner, viewport: DESKTOP, ownServer: "Toggle Coding on this test server only" },
		ctx,
	);
	const b = page.browser;
	try {
		await page.open("/-/plugin/pi.coding?app=pi.chrome.plugins");
		await b.wait(shown(`${SIDEBAR} ${RAIL}`));
		await b.click('[data-chrome-plugin-switch="coding"]');
		await b.click("[data-chrome-plugins-also] [data-things-confirm-go]");
		await b.wait(`!document.querySelector('${SIDEBAR}')`);
		await page.open(PLUGINS);
		await b.wait(shown(LIST));
		assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
		assert.equal((await b.box(PANEL)).x, 0);
		await b.click('a[href*="/plugin/edikabe.tuning"]');
		await b.wait(shown("[data-chrome-plugin-view]"));
		await page.open(`${PLUGINS}&modal=pi.chrome.me/tuning`);
		await b.wait(shown("[data-tuning-no-coding]"));
		await page.open(HOME);
		await b.wait(shown("[data-home-view]"));
		assert.equal((await b.box(MAIN)).x, 0);
		assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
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
		assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
		assert.equal(await b.evaluate(`document.querySelector('${LIST}').parentElement.getBoundingClientRect().x`), 0);
		await b.click('a[href*="/plugin/edikabe.tuning"]');
		await b.wait(shown("[data-chrome-plugin-view]"));
		assert.deepEqual(b.errors, []);
	} finally {
		await page.close(ctx);
	}
});

async function makeProject(page: OpenedPage, name: string) {
	return page.server.host.root(async (root) => {
		const things = await root.get(Things, {});
		const workspace = await things.pi({}, root);
		return (
			await makeWorkspace(
				things,
				Project,
				{ workspace, name, input: { folder: tmpdir() }, by: { kind: "person", person: page.as.person } },
				root,
			)
		).workspace;
	}, ctx);
}
test(
	"Palette: bilingual search, keyboard navigation, tinted rail icons and mobile layout",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const category = "[data-tuning-category]";
		const search = "[data-tuning-search]";
		const icon = (id: string) => `[data-tuning-icon="${id}"]`;
		const buttonCount = "document.querySelectorAll('[data-tuning-icons] button').length";
		try {
			const folder = await makeProject(page, "Studio");
			const glyph = `[data-coding-fold="${folder}"] [data-tuning-color="emerald"]`;
			await language(page, "fr");
			await page.open(ME);
			await b.wait(shown(search));
			assert.equal(await b.evaluate(buttonCount), 272);
			await b.click('button[data-tuning-color="emerald"]');
			await b.wait(shown(glyph));
			await b.settled(search);
			if (process.env.TUNING_GRID) await b.screenshot(process.env.TUNING_GRID);
			await select(page, category, "tinted");
			await b.wait(`${buttonCount}===32`);
			await b.click(icon("line-code"));
			await b.call("Input.dispatchKeyEvent", {
				type: "keyDown",
				key: "ArrowRight",
				code: "ArrowRight",
				windowsVirtualKeyCode: 39,
			});
			await b.wait(`document.activeElement?.matches('${icon("line-terminal")}')`);
			await b.enter();
			await b.wait(shown(`${icon("line-terminal")}[aria-pressed="true"]`));
			await b.wait(shown(`${glyph} svg`));
			assert.ok(
				await b.evaluate(
					`getComputedStyle(document.querySelector('${glyph} svg')).color === getComputedStyle(document.querySelector('button[data-tuning-color="emerald"] span')).backgroundColor`,
				),
			);
			await b.type(search, "reseau neuronal");
			await b.wait(`${buttonCount}===1`);
			await b.wait(shown(`${icon("line-neurology")}[aria-label="Réseau neuronal"]`));
			await language(page, "en");
			await b.wait(shown(`${icon("line-neurology")}[aria-label="Neural network"]`));
			await b.type(search, "zzz");
			await b.wait(shown(`${PANEL_READY} output`));
			await b.reload();
			await b.wait(shown(`${icon("line-terminal")}[aria-pressed="true"]`));
			await b.wait(shown(`${glyph} svg`));
			await b.size(PHONE);
			await b.wait(shown(search));
			await select(page, category, "nature");
			await b.type(search, "planete");
			await b.wait(`${buttonCount}===1`);
			await b.click(icon("🪐"));
			await b.wait(shown(`${icon("🪐")}[aria-pressed="true"]`));
			assert.ok(
				await b.evaluate(
					`(()=>{const el=document.querySelector('${PANEL_READY}');return el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth;})()`,
				),
			);
			if (process.env.TUNING_PHONE) await b.screenshot(process.env.TUNING_PHONE);
			await b.size(DESKTOP);
			await b.wait(shown(glyph));
			assert.match(await b.text(glyph), /🪐/);
			await b.click(icon(""));
			await b.wait(shown(`${glyph} svg`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Tuning personalizes one folder and the chat without renaming or changing app routes",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: { ...DESKTOP, width: 1660 } }, ctx);
		const b = page.browser;
		try {
			const folder = await makeProject(page, "Studio");
			const session = await makeSession(page);
			const path = `/at/w/${session}?app=pi.coding.app`;
			await page.open(path);
			await b.wait(shown(`[data-coding-row="${folder}"]`));
			await b.wait(shown("[data-composer]"));
			const content = "[data-transcript-scroller] > [data-selectable]";
			await b.wait(shown(content));
			const normal = (await b.box(content)).width;
			const composer = (await b.box("[data-composer]")).width;
			const railWidth = (await b.box(RAIL)).width;
			const row = `[data-coding-item]:has([data-coding-row="${folder}"])`;
			const box = await b.box(`[data-coding-row="${folder}"]`);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 24, y: box.y + 10 });
			await b.click(`${row} [data-coding-more]`);
			await b.click('[data-coding-action="edikabe.tuning.customize-folder"]');
			await b.wait(shown(PANEL_READY));
			await b.wait(shown("[data-tuning-project]"));
			assert.equal(await b.evaluate(`document.querySelector('[data-tuning-project]').value`), folder);
			await b.click('[data-tuning-panel] button[data-tuning-color="iris"]');
			await b.click('[data-tuning-icon="🚀"]');
			await b.click('[data-width-option="compact"]');
			assert.ok((await b.box(content)).width < normal);
			assert.ok((await b.box("[data-composer]")).width < composer);
			await b.click('[data-width-option="normal"]');
			assert.equal((await b.box(content)).width, normal);
			await b.click('[data-width-option="full"]');
			const full = (await b.box(content)).width;
			await b.click('[data-width-option="wide"]');
			await b.wait(`!!document.querySelector('[data-tuning-width="wide"]')`);
			assert.ok(
				await b.evaluate(
					`new Set([...document.querySelectorAll('[data-tuning-panel] button[data-tuning-color]')].map(e=>getComputedStyle(e.firstElementChild).backgroundColor)).size===32`,
				),
			);
			assert.equal((await b.box(RAIL)).width, railWidth);
			assert.ok((await b.box(content)).width < full);
			assert.ok((await b.box("[data-composer]")).width > composer);
			if (process.env.TUNING_PANEL) await b.screenshot(process.env.TUNING_PANEL);
			assert.ok((await b.box(content)).width > normal);
			await b.click("[data-me-close]");
			await b.wait(`!document.querySelector('${PANEL_READY}')`);
			assert.ok((await b.text(`[data-coding-row="${folder}"]`)).includes("Studio"));
			await b.reload();
			await b.wait(shown(`[data-coding-fold="${folder}"] [data-tuning-color="iris"]`));
			assert.ok((await b.text(`[data-coding-fold="${folder}"]`)).includes("🚀"));
			await b.wait(shown(content));
			assert.ok((await b.box(content)).width > normal);
			await b.size(PHONE);
			await b.wait(`!document.querySelector('[data-tuning-width], [data-tuning-dock]')`);
			await b.wait(shown("[data-composer]"));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

async function select(page: OpenedPage, selector: string, value: string) {
	const b = page.browser;
	await b.wait(`!!document.querySelector('${selector} option[value="${value}"]')`);
	await b.evaluate(
		`(()=>{const e=document.querySelector('${selector}');e.value='${value}'; e.dispatchEvent(new Event('change',{bubbles:true}));})()`,
	);
}
test("Dock adds, reorders, opens and removes a resource, including in Plugins", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		const folder = await makeProject(page, "Studio");
		const doc = await page.server.host.root(async (root) => {
			const things = await root.get(Things, {});
			return (
				await makeThing(
					things,
					DocumentKind,
					{
						workspace: folder,
						name: "Roadmap",
						input: { markdown: "First item" },
						by: { kind: "person", person: page.as.person },
					},
					root,
				)
			).thing;
		}, ctx);
		await page.open(`/at/w/${folder}/t/${doc}?view=${DocumentView}`);
		await b.wait(shown('[data-frame="target"] [data-markdown-documents-view]'));
		await checkSidebar(page);
		assert.match(await b.text("[data-markdown-documents-view]"), /First item/);
		await page.open(`/at/w/${folder}/settings`);
		await b.wait(shown('[data-frame="target"]'));
		await checkSidebar(page);
		const pin = `[data-tuning-pin="${doc}"]`;
		const link = `[data-tuning-link="${doc}"]`;
		await page.open("/?app=pi.coding.app");
		await b.wait(shown(PLUGIN_LINK));
		await b.click(MANAGE);
		await b.wait(shown(PANEL_READY));
		await select(page, "[data-tuning-source]", folder);
		await select(page, "[data-tuning-add]", `thing:${doc}`);
		await b.wait(shown(link));
		assert.match(await b.text(link), /Roadmap/);
		await b.click(`${pin} [data-tuning-up]`);
		await b.wait(`document.querySelector('${SHORTCUTS} a')?.dataset.tuningLink==='${doc}'`);
		await b.click("[data-me-close]");
		await b.click(PLUGIN_LINK);
		await b.wait(shown(LIST));
		await b.reload();
		await b.wait(shown(`${SIDEBAR} ${link}`));
		assert.equal(await b.evaluate(`document.querySelector('${SHORTCUTS} a')?.dataset.tuningLink`), doc);
		await b.click(link);
		await b.wait(shown("[data-markdown-documents-view]"));
		await b.click(MANAGE);
		// Removing access must drop the link and its old name without dropping the editable pin.
		const client = await page.server.client(page.as, ctx);
		await client.root(async (root) => {
			const place = await root.get(Workspace, { workspace: folder });
			assert.ok(place.removeThing);
			await place.removeThing({ thing: doc }, root);
		}, ctx);
		await b.wait(`!document.querySelector('${link}')`);
		await b.wait(`document.querySelector('${pin}')?.textContent.includes('indisponible')`);
		assert.doesNotMatch(await b.text(pin), /Roadmap/);
		await b.click(`${pin} [data-tuning-remove]`);
		await b.wait(`!document.querySelector('${link}')`);
		await b.click('[data-tuning-pin="pi.chrome.plugins"] [data-tuning-remove]');
		await b.reload();
		await b.wait(shown("[data-tuning-add]"));
		assert.equal(await b.evaluate(`document.querySelectorAll('${SHORTCUTS} [data-tuning-link]').length`), 0);
		await select(page, "[data-tuning-add]", "app:pi.chrome.plugins");
		await b.wait(shown(PLUGIN_LINK));
		await b.click("[data-tuning-show-dock]");
		await b.wait(`!document.querySelector('${SHORTCUTS}')`);
		await b.reload();
		await b.wait(shown(PANEL_READY));
		assert.ok(await b.evaluate(`!document.querySelector('${SHORTCUTS}')`));
		await b.click("[data-tuning-show-dock]");
		await b.wait(shown(PLUGIN_LINK));
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});

test(
	"Personal preferences switch languages live and reset only after confirmation",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const folder = await makeProject(page, "Home");
			const marked = `[data-coding-fold="${folder}"] [data-tuning-color="mint"]`;
			await page.open(ME);
			await b.wait(shown("[data-tuning-project]"));
			await language(page, "en");
			await b.wait(`document.querySelector('${PANEL_READY}').textContent.includes('Conversation width')`);
			assert.match(await b.text(PANEL_READY), /Folder colors and icons/);
			assert.match(await b.text(PANEL_READY), /Shortcut dock/);
			await b.click('button[data-tuning-color="mint"]');
			await b.wait(shown(marked));
			await b.click("[data-tuning-folders]");
			await b.wait(`!document.querySelector('${marked}')`);
			await b.click("[data-tuning-folders]");
			await b.wait(shown(marked));
			await b.click("[data-tuning-clear]");
			await b.wait(`!document.querySelector('${marked}')`);
			await b.click('button[data-tuning-color="mint"]');
			await b.click('[data-width-option="compact"]');
			await b.click(SETTING);
			await b.click("[data-tuning-show-dock]");
			await b.click("[data-tuning-commands]");
			await b.click("[data-tuning-reset]");
			await language(page, "fr");
			await b.wait(`document.querySelector('[data-tuning-confirm]')?.textContent==='Réinitialiser'`);
			assert.match(await b.text(PANEL_READY), /Couleurs et icônes des dossiers/);
			assert.match(await b.text(PANEL_READY), /Largeur des conversations/);
			assert.match(await b.text(PANEL_READY), /Dock de raccourcis/);
			await b.click("[data-tuning-cancel]");
			await b.reload();
			await b.wait(shown(marked));
			await b.wait(shown('[data-width-option="compact"][aria-pressed="true"]'));
			assert.ok(await b.evaluate(`!document.querySelector('${SHORTCUTS}')`));
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(shown(PLUGIN_LINK));
			await b.reload();
			await b.wait(shown('[data-width-option="normal"][aria-pressed="true"]'));
			await b.wait(shown('[data-tuning-commands][aria-checked="true"]'));
			await b.wait(shown(`[data-coding-fold="${folder}"] [data-tuning-color="plain"]`));
			await b.click("[data-me-close]");
			await b.click(PLUGIN_LINK);
			await b.wait(shown(`${SIDEBAR} ${RAIL}`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

const FIELD = "[data-command-menu] input";
const rowFor = (title: string) => `[data-command-row="${title}"]`;
async function commandMenu(page: OpenedPage, query: string) {
	const b = page.browser;
	const modifiers = (await b.evaluate<boolean>(`/^Mac/.test(navigator.platform)`)) ? 4 : 2;
	for (const type of ["keyDown", "keyUp"])
		await b.call("Input.dispatchKeyEvent", { type, modifiers, code: "KeyK", key: "k", windowsVirtualKeyCode: 75 });
	await b.wait(shown(FIELD));
	await b.settled(FIELD);
	if (query) await b.type(FIELD, query);
}

test(
	"Command menu lists active personal plugins once and respects the per-device switch",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await language(page, "en");
			await page.open(HOME);
			await b.wait(shown(PLUGIN_LINK));
			await commandMenu(page, "My plugins");
			await b.wait(shown(rowFor("My plugins")));
			await b.wait(`!!document.querySelector('[data-command-more="edikabe.tuning.my-plugins"]')`);
			await b.enter();
			await b.wait(shown(rowFor("Tuning")));
			assert.equal(await b.evaluate(`document.querySelectorAll('${rowFor("Tuning")}').length`), 1);
			assert.ok(await b.evaluate(`!document.querySelector('${rowFor("Coding")}')`));
			await b.type(FIELD, "edikabe.tuning");
			await b.wait(`document.querySelectorAll('[data-command-row]').length===1`);
			await b.enter();
			await b.wait(shown(PANEL_READY));
			await language(page, "fr");
			await b.wait(`document.querySelector('${PANEL_READY}').textContent.includes('Afficher mes plugins')`);
			await b.click("[data-me-close]");
			await commandMenu(page, "mes plugins");
			await b.wait(shown(rowFor("Mes plugins")));
			await b.escape();
			await b.wait(`!document.querySelector('${FIELD}')`);
			await commandMenu(page, "Tuning");
			await b.wait(shown(rowFor("Tuning")));
			await b.enter();
			await b.wait(shown(PANEL_READY));
			await b.click("[data-tuning-commands]");
			await b.click("[data-me-close]");
			await commandMenu(page, "");
			assert.ok(await b.evaluate(`!document.querySelector('[data-command-more^="edikabe.tuning."]')`));
			await b.escape();
			await b.reload();
			await b.wait(shown(PLUGIN_LINK));
			await commandMenu(page, "");
			assert.ok(await b.evaluate(`!document.querySelector('[data-command-more^="edikabe.tuning."]')`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Command menu opens a single resource, offers a choice, and follows translations and plugin removal",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{
				plugins: [ROOT],
				as: owner,
				viewport: DESKTOP,
				ownServer: "Switch off the sample plugin on this server only",
			},
			ctx,
		);
		const b = page.browser;
		const create = (name: string) =>
			page.server.host.root(async (root) => {
				const things = await root.get(Things, {});
				const workspace = await things.pi({}, root);
				return (
					await makeThing(
						things,
						Sample,
						{ workspace, name, input: {}, by: { kind: "person", person: page.as.person } },
						root,
					)
				).thing;
			}, ctx);
		try {
			await language(page, "en");
			// Install before navigation. A page rollout can close a menu opened while the new bundle arrives.
			await cp(join(import.meta.dirname, "fixture"), join(page.server.userRoot, "sample"), { recursive: true });
			await page.server.apply(ctx);
			await page.open(HOME);
			await b.wait(shown(PLUGIN_LINK));
			await commandMenu(page, "Sample");
			await b.wait(shown(rowFor("Sample")));
			await b.enter();
			await b.wait(shown("[data-chrome-plugin-view]"));
			assert.match(await b.evaluate<string>("location.pathname"), /plugin\/edikabe.sample/);
			await create("Alpha");
			await commandMenu(page, "Sample");
			await b.wait(shown(rowFor("Sample")));
			await b.enter();
			await b.wait(shown("[data-sample]"));
			const beta = await create("Beta");
			await commandMenu(page, "Sample");
			await b.wait(shown(rowFor("Sample")));
			await language(page, "fr");
			await b.wait(shown(rowFor("Exemple")));
			assert.ok(await b.evaluate(`!document.querySelector('${rowFor("Sample")}')`));
			await b.enter();
			await b.wait(shown(rowFor("Beta")));
			await b.wait(shown(rowFor("Alpha")));
			await b.type(FIELD, "Beta");
			await b.wait(`!document.querySelector('${rowFor("Alpha")}')`);
			await b.enter();
			await b.wait(`location.href.includes('${beta}')`);
			await b.wait(shown("[data-sample]"));
			await page.open("/-/plugin/edikabe.sample?app=pi.chrome.plugins");
			await b.wait(shown("[data-chrome-plugin-switch]"));
			await b.click("[data-chrome-plugin-switch]");
			await b.wait(
				shown('[data-chrome-plugin-switch][aria-checked="false"]:not(:disabled):not([aria-disabled="true"])'),
			);
			await commandMenu(page, "");
			await b.wait(shown(rowFor("Tuning")));
			await b.wait(`!document.querySelector('${rowFor("Exemple")}, ${rowFor("Sample")}')`);
			await b.escape();
			await b.wait(`!document.querySelector('${FIELD}')`);
			await b.click("[data-chrome-plugin-switch]");
			await b.wait(
				shown('[data-chrome-plugin-switch][aria-checked="true"]:not(:disabled):not([aria-disabled="true"])'),
			);
			await b.wait(`document.querySelector('[data-chrome-plugin-view]').textContent.includes('Exemple')`);
			await commandMenu(page, "Sample");
			await b.wait(shown(rowFor("Exemple")));
			assert.equal(await b.evaluate(`document.querySelectorAll('${rowFor("Exemple")}').length`), 1);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

// Optional integration with local checkouts of the companion plugins, staged without dev dependencies.
const companions = process.env.TUNING_COMPANIONS;
if (companions)
	test(
		"Tasks and Agent activity use their session panes and fall back to their full apps",
		{ skip: BROWSER_SKIP },
		async () => {
			const page = await openPage(
				{
					plugins: [...plugins, join(companions, "tasks"), join(companions, "agents-activity")],
					as: owner,
					viewport: { ...DESKTOP, width: 1660 },
				},
				ctx,
			);
			const b = page.browser;
			try {
				const session = await makeSession(page);
				await language(page, "fr");
				await page.open(`/at/w/${session}?app=pi.coding.app`);
				const tasks = '[data-tuning-link="edikabe.tasks.app"]';
				const agents = '[data-tuning-link="edikabe.agents-activity.app"]';
				await b.wait(shown(tasks));
				assert.match(
					await b.evaluate<string>(`document.querySelector('${tasks}').href`),
					/~side\/edikabe.tasks.pane/,
				);
				await commandMenu(page, "Tasks");
				await b.wait(shown(rowFor("Tasks")));
				await b.enter();
				await b.wait(shown('[data-tasks-pane] [data-tasks="ready"]'));
				await b.click(agents);
				await b.wait(shown('[data-agents="pane"]'));
				await b.click(PLUGIN_LINK);
				await b.wait(shown(`${SIDEBAR} ${tasks}`));
				if (process.env.TUNING_SHOT) await b.screenshot(process.env.TUNING_SHOT);
				await b.click(tasks);
				await b.wait(shown('[data-tasks-app] [data-tasks="ready"]'));
				const side = await checkSidebar(page);
				assert.equal((await b.box("[data-tasks-app]")).x, side.width);
				if (process.env.TUNING_TASKS) await b.screenshot(process.env.TUNING_TASKS);
				await commandMenu(page, "edikabe.agents-activity");
				await b.wait(shown(rowFor("Activité des agents")));
				await b.enter();
				await b.wait(shown('[data-agents="app"]'));
				assert.deepEqual(await checkSidebar(page), side);
				// This app centers a capped column. The sidebar must not displace its center within main.
				const overview = await b.box('[data-agents="app"]');
				const main = await b.box(MAIN);
				assert.equal(overview.x + overview.width / 2, main.x + main.width / 2);
				await b.click("[data-coding-rail-collapse]");
				await b.wait(shown(`${RAIL}[data-collapsed]`));
				await b.back();
				await b.wait(shown("[data-tasks-app]"));
				assert.ok((await checkSidebar(page)).width < 110);
				await b.click("[data-coding-rail-collapse]");
				await b.click(`[data-coding-row="${session}"]`);
				await b.wait(shown(`[data-coding-session="${session}"]`));
				assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);

// A page may render the outgoing command hold again after Chord released its writable.
test("Hot reload retires the old command provider without losing the live menu", { skip: BROWSER_SKIP }, async () => {
	const dir = await mkdtemp(join(tmpdir(), "tuning-live-"));
	try {
		await cp(ROOT, dir, { recursive: true });
		const page = await openPage(
			{ plugins: [dir], as: owner, viewport: DESKTOP, ownServer: "Reload the running web facet" },
			ctx,
		);
		const b = page.browser;
		try {
			await page.open("/-/plugin/edikabe.tuning?app=pi.chrome.plugins");
			await b.wait(shown("[data-chrome-plugin-check-again]"));
			await commandMenu(page, "Tuning");
			await b.wait(shown(rowFor("Tuning")));
			await b.escape();
			await b.settled("[data-chrome-plugin-check-again]");
			const web = join(dir, "src", "sidebar.tsx");
			await writeFile(
				web,
				(await readFile(web, "utf8")).replace('data-tuning-sidebar=""', 'data-tuning-sidebar="new"'),
			);
			await b.click("[data-chrome-plugin-check-again]");
			await b.wait(shown('[data-tuning-sidebar="new"]'));
			await b.settled(PLUGIN_LINK);
			await commandMenu(page, "Tuning");
			await b.wait(shown(rowFor("Tuning")));
			assert.equal(await b.evaluate(`document.querySelectorAll('${rowFor("Tuning")}').length`), 1);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

// Keep browser storage but close the old web facet during the upgrade: 0.4.0 cannot safely hot-reload itself.
const previous = process.env.TUNING_PREVIOUS;
if (previous)
	test(
		"Upgrading preserves old folder choices and the sidebar opt-out in all apps",
		{ skip: BROWSER_SKIP },
		async () => {
			const dir = await mkdtemp(join(tmpdir(), "tuning-upgrade-"));
			try {
				await cp(previous, dir, {
					recursive: true,
					filter: sourceOnly,
				});
				const page = await openPage(
					{ plugins: [dir], as: owner, viewport: DESKTOP, ownServer: "Test a plugin upgrade only on this server" },
					ctx,
				);
				const b = page.browser;
				try {
					await language(page, "fr");
					const folder = await makeProject(page, "Before");
					const version = async (path: string): Promise<string> =>
						JSON.parse(await readFile(join(path, "plugin.json"), "utf8")).version;
					const before = await version(dir);
					const hasPanel = before !== "0.1.0";
					if (hasPanel) {
						await page.open(ME);
						await b.wait(shown("[data-tuning-project]"));
						await b.click('button[data-tuning-color="mint"]');
						await b.click('[data-tuning-icon="🛠️"]');
					}
					await page.open(PLUGINS);
					await b.wait(shown(`${SIDEBAR} ${RAIL}`));
					await b.click(SETTINGS);
					await b.wait(shown(SETTING));
					await b.click(SETTING);
					await b.wait(shown(`${SETTING}[aria-checked="false"]`));
					await b.click(LINK);
					await b.click('a[href*="/plugin/edikabe.tuning"]');
					await b.wait(shown("[data-chrome-plugin-check-again]"));
					assert.ok((await b.text("[data-chrome-plugin-facts]")).includes(before));
					assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
					await b.open("about:blank");
					// A checkout replaces deleted root entry points too. Do not mix flat and src/ layouts.
					for (const file of await readdir(dir)) {
						if (/\.(tsx?|css)$/.test(file)) await rm(join(dir, file));
					}
					await cp(ROOT, dir, { recursive: true });
					await page.server.apply(ctx);
					await page.open("/-/plugin/edikabe.tuning?app=pi.chrome.plugins");
					await b.wait(
						`document.querySelector('[data-chrome-plugin-facts]')?.textContent.includes(${JSON.stringify(await version(ROOT))})`,
					);
					await page.open(HOME);
					await b.wait(shown("[data-home-view]"));
					assert.equal((await b.box(MAIN)).x, 0);
					await page.open(ME);
					await b.wait(shown('[data-tuning-commands][aria-checked="true"]'));
					await b.wait(shown("[data-tuning-category]"));
					if (hasPanel) {
						await b.wait(shown(`[data-coding-fold="${folder}"] [data-tuning-color="mint"]`));
						await b.wait(shown('[data-tuning-icon="🛠️"][aria-pressed="true"]'));
					}
					await b.wait(shown(`${SETTING}[aria-checked="false"]`));
					await b.click("[data-me-close]");
					await b.settled(PLUGIN_LINK);
					await commandMenu(page, "Tuning");
					await b.wait(shown(rowFor("Tuning")));
					await b.enter();
					await b.wait(shown(PANEL_READY));
					await b.click("[data-me-close]");
					await b.click(PLUGIN_LINK);
					await b.wait(shown(LIST));
					assert.ok(await b.evaluate(`!document.querySelector('${SIDEBAR}')`));
					assert.deepEqual(b.errors, []);
					assert.deepEqual(page.server.errors, []);
				} finally {
					await page.close(ctx);
				}
			} finally {
				await rm(dir, { recursive: true, force: true });
			}
		},
	);
