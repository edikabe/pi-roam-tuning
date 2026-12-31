import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before } from "node:test";
import { BACKGROUND_CONTEXT as ctx, SIGN_IN_STORAGE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { DocumentKind } from "@earendil-works/pi-roam/v1/markdown-documents";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SignIns } from "@earendil-works/pi-roam/v1/server/sign-in";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	type Browser,
	callAnswer,
	ids,
	type OpenedPage,
	type PagePerson,
	TEST_MODEL_PROVIDER,
	testModelProvider,
	type Viewport,
} from "@earendil-works/pi-roam/v1/testing";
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

export async function makeProject(page: OpenedPage, name: string, locked = false) {
	return page.server.host.root(async (root) => {
		const things = await root.get(Things, {});
		const workspace = await things.pi({}, root);
		return (
			await makeWorkspace(
				things,
				Project,
				{
					workspace,
					name,
					input: { folder: tmpdir(), private: locked },
					by: { kind: "person", person: page.as.person },
				},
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
async function makeSession(page: OpenedPage, script: string[] = ["Ready."], name = "My session") {
	const pi = await page.server.host.root(async (root) => (await root.get(Things, {})).pi({}, root), ctx);
	const provider = await testModelProvider(page.server, { workspace: pi, by: page.as, script }, ctx);
	const model = { provider, model: ids.model("faux-1"), thinking: "off" } as const;
	return page.server.host.root(async (root) => {
		const made = await makeWorkspace(
			await root.get(Things, {}),
			SessionWorkspace,
			{ workspace: pi, name, input: { model }, by: { kind: "person", person: page.as.person } },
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

export async function rightClick(b: Browser, selector: string) {
	await b.wait(shown(selector));
	await b.evaluate(`document.querySelector('${selector}').scrollIntoView({block:'nearest'})`);
	await b.settled(selector);
	const { x, y, width, height } = await b.box(selector);
	for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
		await b.call("Input.dispatchMouseEvent", {
			type,
			x: x + width / 2,
			y: y + height / 2,
			button: "right",
			buttons: type === "mousePressed" ? 2 : 0,
			clickCount: 1,
		});
	}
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
	return selectIn(page.browser, selector, value);
}
export async function selectIn(b: Browser, selector: string, value: string) {
	await b.wait(`!!document.querySelector('${selector} option[value="${value}"]')`);
	await b.evaluate(
		`(()=>{const e=document.querySelector('${selector}');e.value='${value}'; e.dispatchEvent(new Event('change',{bubbles:true}));})()`,
	);
}

export async function expandSettings(b: Browser) {
	await b.wait(shown("[data-tuning-section]"));
	if (await b.evaluate(shown("[data-settings-bulk=open]"))) {
		await b.click("[data-settings-bulk=open]");
		await b.wait(shown("[data-settings-bulk=close]"));
	}
}
export async function go(page: OpenedPage, tab: Tab) {
	const b = page.browser;
	await b.wait(shown(PANEL_READY));
	if (await b.evaluate(shown(`[data-finder-card="${tab}"]`))) await b.click(`[data-finder-card="${tab}"]`);
	else if (await b.evaluate(shown("[data-tuning-jump]"))) await select(page, "[data-tuning-jump]", tab);
	else await b.click(`[data-tuning-tab="${tab}"]`);
	await b.wait(shown(`[data-tuning-section="${tab}"]`));
	await expandSettings(b);
}
export { ROOT, plugins, sourceOnly, ME, PANEL_READY, shown, makeSession, language, select };

// A second person or device on this isolated test server, with independent browser storage.
export async function signIn(page: OpenedPage, guest: Browser, reader: PagePerson, viewport: Viewport) {
	const issued = await page.server.host.root(
		async (root) =>
			(await root.get(SignIns, {})).issue(
				{
					person: reader.person,
					name: reader.name,
					provider: "test",
					subject: reader.person,
					label: "Second browser",
					kind: "browser",
				},
				root,
			),
		ctx,
	);
	await guest.size(viewport);
	await guest.open(`${page.origin}/_pi-roam/signed-in`);
	await guest.evaluate(`localStorage.setItem(${JSON.stringify(SIGN_IN_STORAGE)},${JSON.stringify(issued.token)})`);
}

export async function offer(page: OpenedPage, code: string) {
	const b = page.browser;
	const id = await makeSession(page, [callAnswer("codemode", { code }), "Ready."]);
	const path = `/at/w/${id}?app=pi.coding.app`;
	await page.open(path);
	await b.wait(shown("[data-message]"));
	await b.type("[data-message]", "Tuning");
	await b.click("[data-composer-send]:not(:disabled)");
	await b.wait(
		`Array.from(document.querySelectorAll('[data-transcript-markdown] p')).some(p=>p.textContent==='Ready.')`,
	);
	await b.wait(shown("[data-tuning-review]"));
	return { path, id };
}

// The drawer may still be moving between two geometry reads, even when its rows are clickable.
export async function openDrawer(b: Browser) {
	await b.wait(shown("[data-coding-rail-open]"));
	await b.click("[data-coding-rail-open]");
	await b.wait(`document.querySelector('[data-coding-drawer]')?.getBoundingClientRect().x >= -0.01`);
	await b.evaluate(
		`Promise.all(document.querySelector('[data-coding-drawer]').getAnimations().map(a=>a.finished)).then(()=>true)`,
	);
}

// A label's box includes its icon gutter. Measure an actual glyph in the native title instead.
export function railTextX(b: Browser, id: string, part: string) {
	return b.evaluate<number>(`(()=>{
  const n=document.querySelector('[data-coding-row="${id}"] [data-coding-row-name]').firstChild;
  const start=n.data.indexOf(${JSON.stringify(part)});
  const range=new Range(); range.setStart(n,start); range.setEnd(n,start+1);
  return range.getBoundingClientRect().x;
 })()`);
}

// Change the range as the browser would, without bypassing React's onChange.
export async function setIndent(b: Browser, value: number) {
	await b.evaluate(`(()=>{
		const slider = document.querySelector('[data-tuning-layout="indent"]');
		Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(slider,${value});
		slider.dispatchEvent(new Event('input',{bubbles:true}));
	})()`);
	await b.wait(
		`document.querySelector('[data-tuning-group-preview]').style.getPropertyValue('--tuning-indent') === '${value}px'`,
	);
}

export async function commandMenu(page: OpenedPage, query: string) {
	const b = page.browser;
	const FIELD = "[data-command-menu] input";
	const modifiers = (await b.evaluate<boolean>(`/^Mac/.test(navigator.platform)`)) ? 4 : 2;
	for (const type of ["keyDown", "keyUp"])
		await b.call("Input.dispatchKeyEvent", { type, modifiers, code: "KeyK", key: "k", windowsVirtualKeyCode: 75 });
	await b.wait(shown(FIELD));
	await b.settled(FIELD);
	if (query) await b.type(FIELD, query);
}
