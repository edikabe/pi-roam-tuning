import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before } from "node:test";
import { BACKGROUND_CONTEXT as ctx, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { DocumentKind } from "@earendil-works/pi-roam/v1/markdown-documents";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids, type OpenedPage, TEST_MODEL_PROVIDER, testModelProvider } from "@earendil-works/pi-roam/v1/testing";
import type { Tab } from "../src/navigation.ts";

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
const ME = "/?app=pi.coding.app&modal=pi.chrome.me/tuning";
const PANEL_READY = "[data-tuning-panel]";
const shown = (selector: string) => `document.querySelector('${selector}')?.getClientRects().length > 0`;

export async function makeProject(page: OpenedPage, name: string) {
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

export function makeDocument(page: OpenedPage, folder: WorkspaceId) {
	return page.server.host.root(async (root) => {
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
}
async function makeSession(page: OpenedPage, script: string[] = ["Ready."]) {
	const pi = await page.server.host.root(async (root) => (await root.get(Things, {})).pi({}, root), ctx);
	const provider = await testModelProvider(page.server, { workspace: pi, by: page.as, script }, ctx);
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

export async function shot(page: OpenedPage, name: string) {
	if (process.env.TUNING_SHOTS) await page.browser.screenshot(join(process.env.TUNING_SHOTS, `${name}.png`));
}
export function css(page: OpenedPage, selector: string, prop: string) {
	return page.browser.evaluate<string>(
		`getComputedStyle(document.querySelector('${selector}')).getPropertyValue('${prop}').trim()`,
	);
}
export async function scheme(page: OpenedPage, value: "light" | "dark") {
	const client = await page.server.client(page.as, ctx);
	await client.root(
		async (root) => (await root.get(MyPreferences, { key: "pi.chrome.theme" })).set({ version: 1, value }, root),
		ctx,
	);
	await page.browser.wait(`document.documentElement.dataset.colorScheme==='${value}'`);
}

async function select(page: OpenedPage, selector: string, value: string) {
	const b = page.browser;
	await b.wait(`!!document.querySelector('${selector} option[value="${value}"]')`);
	await b.evaluate(
		`(()=>{const e=document.querySelector('${selector}');e.value='${value}'; e.dispatchEvent(new Event('change',{bubbles:true}));})()`,
	);
}

export async function go(page: OpenedPage, tab: Tab) {
	const b = page.browser;
	await b.wait(shown(PANEL_READY));
	if (await b.evaluate(shown("[data-tuning-jump]"))) await select(page, "[data-tuning-jump]", tab);
	else await b.click(`[data-tuning-tab="${tab}"]`);
	await b.wait(shown(`[data-tuning-section="${tab}"]`));
}
export { ROOT, plugins, sourceOnly, ME, PANEL_READY, shown, makeSession, language, select };
