import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, type Browser, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import {
	commandMenu,
	expandSettings,
	go,
	language,
	ME,
	makeDocument,
	makeProject,
	makeSession,
	plugins,
	shot,
	shown,
} from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const id = "edikabe.tuning.collapse-all";
const en = '[data-command-row="Collapse all in the sidebar"]';
const fr = '[data-command-row="Tout replier dans la barre latérale"]';
const menu = "[data-command-menu] input";
const group = (key: string) => `[data-tuning-group="${key}"] > button`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const archive = "[data-coding-archive-fold]";
const closed = (selector: string) => `${selector}[aria-expanded="false"]`;
const expanded = (selector: string) => `${selector}[aria-expanded="true"]`;
async function key(b: Browser) {
	for (const type of ["keyDown", "keyUp"])
		await b.call("Input.dispatchKeyEvent", { type, code: "F8", key: "F8", windowsVirtualKeyCode: 119 });
}

test(
	"Collapse all · menu, real shortcut editor, nested groups, active chat and repeated key",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "3D Models");
			const space = await makeSpace(page, "Espace de test");
			const sub = await makeSpace(page, "Studio", space);
			await makeDocument(page, project);
			await makeDocument(page, sub);
			await makeDocument(page, space);
			const session = await makeSession(page, ["ok"], "🎛️ Tuning");
			await language(page, "fr");
			await page.open(ME);
			await go(page, "dock");
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click("[data-tuning-commands]");
			await go(page, "sidebar");
			await b.click('[data-tuning-mode="grouped"]');
			await b.click('[data-tuning-option="recent"] input');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown("[data-tuning-grouped]"));
			await b.click("[data-me-close]");
			await b.click(`[data-coding-row="${session}"]`);
			await b.wait(shown("[data-message]"));
			await b.wait(shown(group("recent")));
			await b.click(group("recent"));
			await b.click(fold(project));
			await b.wait(shown(closed(group(`resources:${project}`))));
			await b.click(fold(space));
			await b.click(fold(sub));
			await b.click(closed(group(`resources:${sub}`)));
			await b.wait(shown(expanded(group(`resources:${sub}`))));
			await b.click(closed(group(`resources:${space}`)));
			await b.wait(shown(expanded(group(`resources:${space}`))));
			await b.click(archive);
			await b.wait(shown(expanded(archive)));
			const address = await b.evaluate("location.href");
			const finishArchive = () =>
				b.evaluate(
					`Promise.all(document.querySelector('${archive}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
				);
			await finishArchive();
			await shot(page, "before-collapse");
			await commandMenu(page, "réduire tout");
			await b.wait(shown(fr));
			await shot(page, "commande");
			await b.enter();
			await b.wait(`!document.querySelector('${menu}')`);
			await b.wait(shown(closed(group("spaces"))));
			for (const name of ["projects", "sessions", "recent"]) assert.ok(await b.evaluate(shown(closed(group(name)))));
			assert.ok(await b.evaluate(shown(closed(archive))));
			assert.ok(await b.evaluate(shown("[data-message]")));
			assert.equal(await b.evaluate("location.href"), address);
			await finishArchive();
			await shot(page, "after-collapse");
			await b.click(group("projects"));
			await b.wait(shown(closed(fold(project))));
			await b.click(group("spaces"));
			await b.wait(shown(closed(fold(space))));
			await b.click(fold(space));
			await b.wait(shown(closed(fold(sub))));
			await b.wait(shown(closed(group(`resources:${space}`))));
			await b.click(fold(sub));
			await b.wait(shown(closed(group(`resources:${sub}`))));
			await commandMenu(page, "tout replier");
			await b.wait(shown(fr));
			const more = `[data-command-more="${id}"]`;
			const row = await b.box(fr);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: row.x + 20, y: row.y + 10 });
			await b.click(more);
			await b.settled("[data-command-change-keys]");
			await shot(page, "menu-raccourci");
			await b.click("[data-command-change-keys]");
			await b.wait(shown(`[data-keys-only="${id}"]`));
			await b.wait(shown("[data-key-none] > span"));
			await language(page, "en");
			await b.wait(
				`document.querySelector('[data-keys-editor]').textContent.includes('Collapse all in the sidebar')`,
			);
			await language(page, "fr");
			await b.wait(
				`document.querySelector('[data-keys-editor]').textContent.includes('Tout replier dans la barre latérale')`,
			);
			const add = `[data-key-add="${id}"]`;
			await b.evaluate(`document.querySelector('${add}').focus()`);
			await shot(page, "raccourci");
			await b.click(add);
			await b.wait(shown("[data-key-input]"));
			await key(b);
			await b.click("[data-key-save]");
			await b.wait(shown('[data-key-remove="f8"]'));
			await b.click("[data-me-close]");
			await b.wait(shown(expanded(fold(sub))));
			await b.type("[data-message]", "Brouillon");
			const draft = `(()=>{const e=document.querySelector('[data-message]');return e.value ?? e.textContent;})()`;
			await key(b);
			await b.wait(shown(closed(group("spaces"))));
			assert.match(await b.evaluate<string>(draft), /Brouillon/);
			await key(b);
			assert.equal(await b.evaluate(shown(expanded(group("spaces")))), false);
			await b.reload();
			await b.wait(shown(closed(group("spaces"))));
			await b.click(group("spaces"));
			await b.wait(shown(closed(fold(space))));
			await key(b);
			await b.wait(shown(closed(group("spaces"))));
			assert.equal(await b.evaluate("location.href"), address);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Collapse all · native folders and inherited resources, then temporary grouped sections",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Dossier");
			await language(page, "en");
			await page.open("/?app=pi.coding.app");
			await b.wait(shown(fold(project)));
			await b.click('[data-coding-things-switch="content"]');
			await b.click(fold(project));
			const inherited = `[data-coding-item="${project}"] [data-coding-things-fold="above"]`;
			await b.click(inherited);
			await b.wait(shown(expanded(inherited)));
			await b.click(archive);
			await commandMenu(page, "collapse all");
			await b.wait(shown(en));
			await b.click(en);
			await b.wait(shown(closed(fold(project))));
			await b.wait(shown(closed(archive)));
			await b.click(fold(project));
			await b.wait(shown(closed(inherited)));
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('[data-tuning-mode="grouped"]');
			await b.click('[data-tuning-layout="remember"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown(expanded(group("projects"))));
			await b.click("[data-me-close]");
			await commandMenu(page, "fold all");
			await b.wait(shown(en));
			await b.click(en);
			await b.wait(shown(closed(group("projects"))));
			assert.ok(await b.evaluate(`!Object.keys(localStorage).some(k=>k.includes(':edikabe.tuning.collapsed'))`));
			await page.open("/?app=pi.coding.app");
			await b.wait(shown(expanded(group("projects"))));
			await b.wait(shown(closed(fold(project))));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
