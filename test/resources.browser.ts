import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { Things } from "@earendil-works/pi-roam/v1/server";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, go, language, ME, makeDocument, makeProject, plugins, shot, shown } from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const setting = '[data-tuning-layout="foldResources"]';
const remember = '[data-tuning-layout="remember"]';
const apply = "[data-tuning-apply-layout]";
const cancel = "[data-tuning-cancel-layout]";
const sample = (id: string) => `[data-sample-fold="${id}"]`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const resources = (id: string) => `[data-tuning-group="resources:${id}"] > button`;
const inherited = (id: string) => resources(`${id}:above`);
const rootResources = '[data-tuning-group="resources"] > button';
const state = (selector: string, open: boolean) => `${selector}[aria-expanded="${open}"]`;

test(
	"Folder resources · default closed, independent manual decisions, preview, reload, opt-out and no storage",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const root = await page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);
			const project = await makeProject(page, "Tuning");
			const space = await makeSpace(page, "Studio");
			const sub = await makeSpace(page, "Design", space);
			for (const id of [root, project, space, sub]) await makeDocument(page, id);
			const expect = (selector: string, open: boolean) => b.wait(shown(state(selector, open)));
			const toggle = async (selector: string, open: boolean) => {
				await b.click(state(selector, !open));
				await expect(selector, open);
			};
			const edit = async () => {
				await b.click("[data-tuning-manage]");
				await go(page, "sidebar");
				await b.wait(shown(setting));
			};
			const save = async () => {
				await b.click(apply);
				await b.wait(`!document.querySelector('${apply}')`);
				await b.click("[data-me-close]");
			};
			await language(page, "fr");
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('[data-tuning-mode="grouped"]');
			await b.wait(shown(`${setting}:checked`));
			const label = `document.querySelector('${setting}').parentElement.textContent`;
			assert.match(await b.evaluate<string>(label), /Ressources et Héritées/);
			await expect(sample("nested"), false);
			await expect(sample("resources"), true);
			await toggle(sample("nested"), true);
			await expect(sample("above"), false);
			await language(page, "en");
			await b.wait(`${label}.includes('Resources and Inherited')`);
			await expect(sample("nested"), true);
			await b.click(setting);
			await expect(sample("above"), true);
			await b.click(setting);
			await expect(sample("nested"), false);
			await language(page, "fr");
			await b.wait(`${label}.includes('Ressources et Héritées')`);
			await b.evaluate(`document.querySelector('${setting}').scrollIntoView({block:'center'})`);
			await shot(page, "resources-preference");
			await save();
			await b.click('[data-coding-things-switch="content"]');
			await b.wait(shown('[data-coding-things-switch="all"]'));
			await expect(rootResources, true);
			await toggle(rootResources, false);
			for (const id of [project, space, sub]) {
				await toggle(fold(id), true);
				await expect(resources(id), false);
				assert.equal(await b.evaluate(shown(inherited(id))), false);
			}
			const capture = async (name: string) => {
				await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 700, y: 500 });
				await b.evaluate(
					`Promise.all([...document.querySelectorAll('[data-coding-fold]')].flatMap(e=>e.getAnimations({subtree:true}).map(a=>a.finished))).then(()=>true)`,
				);
				await shot(page, name);
			};
			await capture("resources-default");
			await toggle(resources(project), true);
			await expect(inherited(project), false);
			await toggle(inherited(project), true);
			await toggle(resources(space), true);
			await expect(inherited(space), false);
			for (const id of [project, space]) {
				await toggle(fold(id), false);
				await toggle(fold(id), true);
				await expect(resources(id), true);
				await expect(inherited(id), id === project);
			}
			await expect(resources(sub), false);
			await toggle(inherited(project), false);
			await toggle(resources(project), false);
			await b.reload();
			await expect(resources(project), false);
			await toggle(resources(project), true);
			await expect(inherited(project), false);
			await expect(resources(space), true);
			await expect(inherited(space), false);
			await expect(resources(sub), false);
			await capture("resources-remembered");
			await edit();
			await b.click(setting);
			await expect(sample("above"), true);
			await expect(resources(sub), false);
			await b.click(cancel);
			await b.wait(shown(`${setting}:checked`));
			await expect(sample("nested"), false);
			await b.click(setting);
			await save();
			await expect(resources(sub), true);
			await expect(inherited(sub), true);
			await expect(inherited(project), false);
			await expect(inherited(space), true);
			await expect(rootResources, false);
			await edit();
			await b.click(setting);
			await save();
			await expect(resources(sub), false);
			await expect(resources(space), true);
			await expect(inherited(space), false);
			await expect(resources(project), true);
			await toggle(inherited(space), true);
			await b.reload();
			await expect(inherited(space), true);
			await edit();
			await b.click(remember);
			await save();
			await expect(resources(space), false);
			await toggle(resources(space), true);
			await toggle(inherited(space), true);
			await toggle(fold(space), false);
			await toggle(fold(space), true);
			await expect(inherited(space), true);
			await b.wait(`!Object.keys(localStorage).some(k=>k.includes(':edikabe.tuning.collapsed'))`);
			await b.reload();
			await expect(resources(space), false);
			await toggle(resources(space), true);
			await expect(inherited(space), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
