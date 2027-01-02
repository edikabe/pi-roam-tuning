import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, MyMarks, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, setRowFacts, Things } from "@earendil-works/pi-roam/v1/server";
import { ReadAt, ROOT_MAIN, SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, type OpenedPage, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, language, ME, makeProject, plugins, select, shown } from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const toggle = "[data-tuning-pulse]";
const settings = `${ME}/sidebar`;
const option = (key: string) => `[data-pulse-option="${key}"]`;
test("Without Pulse the sidebar has no Pulse controls", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	try {
		await page.open(settings);
		await expandSettings(page.browser);
		await page.browser.wait(shown("[data-tuning-manual-unread]"));
		assert.equal(await page.browser.evaluate(shown(toggle)), false);
	} finally {
		await page.close(ctx);
	}
});
async function unread(page: OpenedPage, workspace: WorkspaceId) {
	const row = await page.server.host.root(async (host) => {
		const things = await host.get(Things, {});
		const { workspace: row } = await makeWorkspace(
			things,
			SessionWorkspace,
			{ workspace, name: "Review", input: {}, by: { kind: "person", person: page.as.person } },
			host,
		);
		await setRowFacts(
			things,
			SessionWorkspace,
			{ row, summary: { run: "idle", main: ROOT_MAIN, busy: 0, answeredAt: 20 } },
			host,
		);
		return row;
	}, ctx);
	const client = await page.server.client(page.as, ctx);
	await client.root(
		async (host) => (await host.get(MyMarks, {})).set({ workspace: row, row, mark: ReadAt.name, value: 10 }, host),
		ctx,
	);
}
const pulse = process.env.TUNING_PULSE;
if (pulse)
	test(
		"Pulse project and space counts: live appearance, localization, grouped tree, restore",
		{ skip: BROWSER_SKIP },
		async () => {
			const page = await openPage({ plugins: [...plugins, pulse, companion], as: owner, viewport: DESKTOP }, ctx);
			const b = page.browser;
			try {
				const project = await makeProject(page, "Lab", true);
				const space = await makeSpace(page, "Studio");
				await unread(page, project);
				await unread(page, space);
				await page.server.host.root(async (host) => {
					const things = await host.get(Things, {});
					const { workspace: row } = await makeWorkspace(
						things,
						SessionWorkspace,
						{ workspace: project, name: "Running", input: {}, by: { kind: "person", person: page.as.person } },
						host,
					);
					await setRowFacts(things, SessionWorkspace, { row, attention: "working" }, host);
				}, ctx);
				await language(page, "en");
				await page.open(settings);
				await expandSettings(page.browser);
				await b.wait(shown(`${toggle}[aria-checked=false]`));
				await b.wait("document.querySelectorAll('[data-pulse-count]').length===2");
				const activity = "[data-tuning-tree-activity]";
				await b.click(activity);
				const mark = `[data-tuning-working="${project}"]`;
				await b.wait(shown(mark));
				const badge = `[data-pulse-count="${project}"]`;
				const css = (key: string) => `getComputedStyle(document.querySelector('${badge}')).${key}`;
				const original = await b.evaluate(css("color"));
				const checkPositions = async () => {
					const count = await b.box(badge);
					const icon = await b.box(`${mark} [data-working]`);
					assert.ok(count.x + count.width <= icon.x);
					return icon.x;
				};
				const column = await checkPositions();
				const name = `[data-coding-row="${project}"] [data-coding-row-name]`;
				const left = (selector: string) => `document.querySelector('${selector}').getBoundingClientRect().left`;
				await b.click(toggle);
				await b.wait(shown(option("shape")));
				assert.match(await b.text(option("shape")), /Count.*Dot/);
				await select(page, option("position"), "after");
				await b.wait(`!!document.querySelector('a[data-coding-row] > ${badge}') && ${left(badge)}>${left(name)}`);
				await select(page, option("position"), "before");
				await b.wait(`${left(badge)}<${left(name)}`);
				assert.equal(await checkPositions(), column);
				await select(page, option("color"), "iris");
				await b.wait(`${css("color")}!==${JSON.stringify(original)}`);
				await select(page, option("shape"), "dot");
				await b.wait(
					"Array.from(document.querySelectorAll('[data-pulse-count]')).every(node=>getComputedStyle(node).fontSize==='0px' && node.textContent==='1' && node.getBoundingClientRect().width>0)",
				);
				await language(page, "fr");
				await b.wait(`document.querySelector('${badge}')?.getAttribute("aria-label")==='Discussions non lues : 1'`);
				assert.match(await b.text(option("shape")), /Compteur.*Pastille/);
				await select(page, option("position"), "end");
				await b.wait(`${left(badge)}-${left(name)}>75`);
				await b.click('[data-tuning-mode="grouped"]');
				await b.wait(shown("[data-tuning-apply-layout]"));
				await b.click("[data-tuning-apply-layout]");
				await b.wait("document.querySelectorAll('[data-tuning-grouped] [data-pulse-count]').length===2");
				await b.wait(`${css("fontSize")}==='0px'`);
				await b.wait(shown(mark));
				await checkPositions();
				await b.reload();
				await b.wait(shown(mark));
				await b.wait(shown(`${toggle}[aria-checked=true]`));
				await b.wait(`!!document.querySelector('${badge}') && ${css("fontSize")}==='0px'`);
				await b.click(toggle);
				await b.wait(`${css("fontSize")}!=='0px' && ${css("color")}===${JSON.stringify(original)}`);
				await b.click(toggle);
				await b.wait(`${css("fontSize")}==='0px'`);
				await b.click("[data-tuning-reset]");
				await b.click("[data-tuning-confirm]");
				await b.wait(`!document.querySelector('${mark}')`);
				await expandSettings(b);
				await b.wait(shown(`${toggle}[aria-checked=false]`));
				await b.wait("document.querySelectorAll('[data-pulse-count]').length===2");
				await b.click(toggle);
				for (const [key, value] of [
					["position", "end"],
					["shape", "count"],
					["color", "plain"],
				])
					await b.wait(`document.querySelector('${option(key)}')?.value==='${value}'`);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);
