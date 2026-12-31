import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, type Browser, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import {
	expandSettings,
	language,
	ME,
	makeDocument,
	makeProject,
	makeSession,
	openDrawer,
	plugins,
	rightClick,
	shot,
	shown,
} from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const row = (id: string) => `[data-coding-row="${id}"]`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const group = (id: string) => `[data-tuning-group="${id}"] > button`;
const resources = (id: string) => group(`resources:${id}`);
const above = (id: string) => group(`resources:${id}:above`);
const opened = (selector: string) => `${selector}[aria-expanded=true]`;
const closed = (selector: string) => `${selector}[aria-expanded=false]`;
const action = (which: "coding" | "tuning", mode: "collapse" | "expand") =>
	`[data-${which}-action="edikabe.tuning.${mode}-branch"]`;
const menu = "[data-tuning-branch-menu]";
const context = "[data-coding-context-menu]";
const archive = "[data-coding-archive-fold]";

async function choose(b: Browser, target: string, which: "coding" | "tuning", mode: "collapse" | "expand") {
	await rightClick(b, target);
	await b.click(action(which, mode));
	await b.wait(`!document.querySelector('${which === "coding" ? context : menu}')`);
}

test(
	"Right-click · grouped titles, real space menu, recursive opening and independent siblings",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Tuning");
			const space = await makeSpace(page, "Studio");
			const studio = await makeSpace(page, "Design", space);
			const nested = await makeSpace(page, "Maquettes", studio);
			const sibling = await makeSpace(page, "Maison");
			for (const id of [project, space, studio, nested, sibling]) await makeDocument(page, id);
			await language(page, "fr");
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('[data-tuning-mode="grouped"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown("[data-tuning-grouped]"));
			await b.click("[data-me-close]");
			await b.click('[data-coding-things-switch="content"]');
			await b.wait(shown('[data-coding-things-switch="all"]'));
			const address = await b.evaluate("location.href");
			await b.click(fold(project));
			await b.wait(shown(closed(resources(project))));
			await rightClick(b, row(space));
			await b.wait(shown(`${context} ${action("coding", "expand")}`));
			assert.ok(await b.evaluate(shown(`${context} [data-coding-action="edikabe.tuning.customize-space"]`)));
			assert.equal(await b.text(action("coding", "collapse")), "Réduire tout");
			assert.equal(await b.text(action("coding", "expand")), "Développer tout");
			await b.settled(context);
			await shot(page, "branche-espace");
			await b.click(action("coding", "expand"));
			for (const id of [space, studio, nested]) await b.wait(shown(opened(above(id))));
			assert.ok(await b.evaluate(shown(closed(fold(sibling)))));
			assert.ok(await b.evaluate(shown(closed(resources(project)))));
			await choose(b, row(studio), "coding", "collapse");
			await b.wait(shown(closed(fold(studio))));
			await b.wait(shown(opened(above(space))));
			await b.click(fold(studio));
			await b.wait(shown(closed(fold(nested))));
			await b.wait(shown(closed(resources(studio))));
			await rightClick(b, `${resources(studio)} [data-coding-group-name]`);
			await b.settled(menu);
			assert.equal(await b.text(action("tuning", "expand")), "Développer tout");
			await shot(page, "branche-ressources");
			await language(page, "en");
			await b.wait(`document.querySelector('${action("tuning", "expand")}')?.textContent === 'Expand all'`);
			assert.equal(await b.text(action("tuning", "collapse")), "Collapse all");
			await b.click(action("tuning", "expand"));
			await b.wait(shown(opened(above(studio))));
			assert.ok(await b.evaluate(shown(closed(fold(nested)))));
			await choose(b, above(studio), "tuning", "collapse");
			await b.wait(shown(closed(above(studio))));
			assert.ok(await b.evaluate(shown(opened(above(space)))));
			await choose(b, group("spaces"), "tuning", "collapse");
			await b.wait(shown(closed(group("spaces"))));
			assert.ok(await b.evaluate(shown(opened(fold(project)))));
			await language(page, "fr");
			await rightClick(b, group("spaces"));
			await b.settled(menu);
			await shot(page, "branche-section");
			await b.escape();
			await b.wait(`!document.querySelector('${menu}')`);
			assert.ok(await b.evaluate(shown(closed(group("spaces")))));
			await choose(b, group("spaces"), "tuning", "expand");
			for (const id of [space, studio, nested, sibling]) await b.wait(shown(opened(above(id))));
			assert.ok(await b.evaluate(shown(closed(resources(project)))));
			await b.click(above(nested));
			await b.wait(shown(closed(above(nested))));
			assert.equal(await b.evaluate("location.href"), address);
			await b.reload();
			await b.wait(shown(closed(above(nested))));
			await b.wait(shown(opened(above(sibling))));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Right-click · native folders and inherited groups, archive, non-expandable rows and active draft",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Tuning");
			const second = await makeProject(page, "Other");
			const thing = await makeDocument(page, project);
			const session = await makeSession(page, ["ok"], "Brouillon");
			await language(page, "en");
			await page.open("/?app=pi.coding.app");
			await b.click(row(session));
			await b.type("[data-message]", "keep me");
			const address = await b.evaluate("location.href");
			await rightClick(b, row(session));
			await b.wait(shown(`${context} [data-coding-action]`));
			assert.equal(await b.evaluate(shown(action("coding", "expand"))), false);
			await b.escape();
			await b.click('[data-coding-things-switch="content"]');
			await b.wait(shown(fold(session)));
			await choose(b, row(session), "coding", "expand");
			await b.wait(shown(opened(fold(session))));
			await choose(b, fold(project), "coding", "expand");
			const inherited = `[data-coding-item="${project}"] [data-coding-things-fold="above"]`;
			await b.wait(shown(opened(inherited)));
			await rightClick(b, `[data-coding-thing="${thing}"]`);
			await b.wait(shown(`${context} [data-coding-action]`));
			assert.equal(await b.evaluate(shown(action("coding", "collapse"))), false);
			await b.escape();
			await choose(b, inherited, "tuning", "collapse");
			await b.wait(shown(closed(inherited)));
			await choose(b, inherited, "tuning", "expand");
			await b.wait(shown(opened(inherited)));
			await choose(b, archive, "tuning", "expand");
			await b.wait(shown(opened(archive)));
			await choose(b, row(project), "coding", "collapse");
			await b.wait(shown(closed(fold(project))));
			await b.click(fold(project));
			await b.wait(shown(closed(inherited)));
			assert.ok(await b.evaluate(shown(opened(archive))));
			assert.ok(await b.evaluate(shown(opened(fold(session)))));
			assert.ok(await b.evaluate(shown(closed(fold(second)))));
			assert.equal(await b.evaluate("location.href"), address);
			assert.match(
				await b.evaluate<string>(
					`(()=>{const e=document.querySelector('[data-message]');return e.value ?? e.textContent;})()`,
				),
				/keep me/,
			);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Branch actions · the touch sheet, no remembered Tuning folds and no change to other projects",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Tuning");
			const other = await makeProject(page, "Untouched");
			await makeDocument(page, project);
			await language(page, "fr");
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('[data-tuning-mode="grouped"]');
			await b.click('[data-tuning-layout="remember"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown("[data-tuning-grouped]"));
			await b.click("[data-me-close]");
			await b.size(PHONE);
			await openDrawer(b);
			const more = `[data-coding-item="${project}"] [data-coding-more]`;
			await b.click(more);
			await b.wait(shown(action("coding", "collapse")));
			await b.click(action("coding", "expand"));
			await b.wait(shown(opened(resources(project))));
			assert.ok(await b.evaluate(shown(closed(fold(other)))));
			await b.click(more);
			await b.click(action("coding", "collapse"));
			await b.wait(shown(closed(fold(project))));
			await b.click(fold(project));
			await b.wait(shown(closed(resources(project))));
			assert.ok(await b.evaluate(`!Object.keys(localStorage).some(k=>k.includes(':edikabe.tuning.collapsed'))`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
