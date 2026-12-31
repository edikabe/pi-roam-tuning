import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, Browser, DESKTOP, openPage, owner, PHONE, person } from "@earendil-works/pi-roam/v1/testing";
import {
	expandSettings,
	go,
	language,
	ME,
	makeProject,
	offer,
	openDrawer,
	plugins,
	select,
	selectIn,
	shot,
	shown,
	signIn,
} from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const tablet = { width: 820, height: 1180, phone: true };
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const arrow = (id: string) => `${fold(id)} > span[aria-hidden] > svg`;
const label = (id: string) => `[data-coding-row="${id}"]`;
const selector = "[data-tuning-project]";
const spaceGlyph = (id: string) => `${fold(id)} [data-tuning-space]`;
const action = '[data-coding-action="edikabe.tuning.customize-space"]';
const saved = '[data-tuning-status="on"]';

test(
	"Spaces: a real space keeps its icon and lines up beside a customized project on a tablet",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: tablet }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Domotique");
			const space = await makeSpace(page, "Espace de test");
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await select(page, selector, project);
			await b.click('[data-tuning-icon="🏠"]');
			const offered = await b.evaluate(`!!document.querySelector('[data-tuning-project] option[value="${space}"]')`);
			await b.click("[data-me-close]");
			await b.settled(fold(space));
			await shot(page, "spaces");
			const icon = `${fold(space)} > span:first-child svg`;
			const expected = await b.box(arrow(project));
			const actual = await b.box(arrow(space));
			const touch = await b.evaluate(shown(icon));
			const name = (await b.box(label(space))).x;
			const projectName = (await b.box(label(project))).x;
			const projectGlyph = `${fold(project)} [data-tuning-color]`;
			assert.equal((await b.box(icon)).x, (await b.box(projectGlyph)).x);

			await b.size({ ...tablet, phone: false });
			await b.settled(fold(space));
			const pointer = await b.evaluate(shown(icon));
			assert.deepEqual(
				{ offered, pointer, touch, chevron: actual.x, name },
				{
					offered: true,
					pointer: true,
					touch: true,
					chevron: expected.x,
					name: projectName,
				},
			);
			const box = await b.box(label(space));
			assert.ok(await b.evaluate(shown(arrow(space))), "Space chevron must remain visible at rest on desktop");
			assert.ok(await b.evaluate(shown(arrow(project))), "Folder chevron must remain visible at rest on desktop");
			assert.equal((await b.box(arrow(space))).x, expected.x);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 2, y: box.y + 2 });
			await b.wait(shown(arrow(space)));
			assert.ok(await b.evaluate(shown(icon)), "Desktop hover must not replace the icon");
			await b.size(tablet);
			await b.wait(shown(`[data-coding-item]:has(${label(space)}) [data-coding-more]`));
			await b.click(`[data-coding-item]:has(${label(space)}) [data-coding-more]`);
			await b.wait(shown(action));
			await b.click(action);
			await b.wait(shown(selector));
			assert.equal(await b.evaluate(`document.querySelector('${selector}').value`), space);
			await b.click('[data-tuning-icon="🚀"]');
			await b.click("[data-tuning-folders]");
			await b.wait(`!document.querySelector('${spaceGlyph(space)}')`);
			assert.equal(await b.evaluate(shown(icon)), false);
			assert.ok(await b.evaluate(shown(arrow(space))));
			await b.click("[data-tuning-folders]");
			await b.wait(shown(spaceGlyph(space)));
			assert.equal(await b.text(spaceGlyph(space)), "🚀");
			await b.click("[data-me-close]");
			await b.settled(fold(space));
			await shot(page, "space-custom");
			for (const viewport of [{ width: 1180, height: 820, phone: true }, PHONE]) {
				await b.size(viewport);
				if (viewport === PHONE) await openDrawer(b);
				await b.settled(fold(space));
				await b.wait(shown(spaceGlyph(space)));
				assert.equal(await b.text(spaceGlyph(space)), "🚀");
				assert.equal((await b.box(spaceGlyph(space))).x, (await b.box(projectGlyph)).x);
				assert.equal((await b.box(arrow(space))).x, (await b.box(arrow(project))).x);
				assert.equal((await b.box(label(space))).x, (await b.box(label(project))).x);
			}
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
test("Spaces: touch menu, subspaces, native reset and sync in both directions", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: tablet }, ctx);
	const b = page.browser;
	const mac = await Browser.start();
	try {
		const space = await makeSpace(page, "Espace de test");
		const nested = await makeSpace(page, "Archives", space);
		await language(page, "fr");
		await page.open("/?app=pi.coding.app");
		await b.wait(shown(`${spaceGlyph(space)} svg`));
		const native = await b.evaluate(`document.querySelector('${spaceGlyph(space)} svg').innerHTML`);
		await b.click(fold(space));
		await b.wait(shown(`${spaceGlyph(nested)} svg`));
		await b.wait(shown(`${spaceGlyph(space)} svg`));
		const row = `[data-coding-item]:has(${label(space)})`;
		await b.click(`${row} [data-coding-more]`);
		await b.wait(shown(action));
		assert.match(await b.text(action), /Personnaliser l’espace/);
		assert.equal(await b.evaluate(shown('[data-coding-action="edikabe.tuning.customize-folder"]')), false);
		await b.click(action);
		await b.wait(shown(selector));
		await b.wait(`document.querySelector('${selector}').value==='${space}'`);
		assert.equal(
			await b.evaluate("document.querySelector('[data-settings-group]')?.dataset.settingsGroup"),
			"folders",
		);
		assert.ok(await b.evaluate(shown("[data-settings-toggle=folders][aria-expanded=true]")));
		assert.ok((await b.box(selector)).y < (await b.box("[data-settings-toggle=alignment]")).y);
		assert.match(await b.text(`${selector} option[value="${nested}"]`), /Espace · Espace de test › Archives/);
		assert.equal(await b.evaluate(`document.querySelector('[data-tuning-icon=""] svg').innerHTML`), native);
		await b.click('button[data-tuning-color="iris"]');
		await b.wait(shown(`${spaceGlyph(space)}[data-tuning-color="iris"] svg`));
		await b.click('[data-tuning-icon="🎮"]');
		await select(page, selector, nested);
		await b.click('[data-tuning-icon="line-lan"]');
		await b.click('button[data-tuning-color="mint"]');
		await shot(page, "space-picker-fr");
		await language(page, "en");
		await b.wait(`document.querySelector('${selector}').getAttribute('aria-label')==='Folder or space'`);
		assert.match(await b.text("[data-tuning-clear]"), /Reset this space/);
		await shot(page, "space-picker");
		await go(page, "sync");
		await b.click('[data-sync-action="start"]');
		await b.click("[data-sync-confirm]");
		await b.wait(shown(saved));
		await b.click("[data-me-close]");
		await b.wait(shown(`${spaceGlyph(nested)}[data-tuning-color="mint"] svg`));
		await b.settled(fold(space));
		await shot(page, "space-nested");
		await signIn(page, mac, page.as, { ...tablet, phone: false });
		await mac.open(`${page.origin}${ME}/sidebar`);
		await expandSettings(mac);
		await mac.wait(shown(saved));
		await mac.wait(`document.querySelector('${spaceGlyph(space)}')?.textContent==='🎮'`);
		await selectIn(mac, selector, nested);
		await mac.wait(shown('[data-tuning-icon="line-lan"][aria-pressed="true"]'));
		await mac.click("[data-tuning-clear]");
		await b.wait(shown(`${spaceGlyph(nested)}[data-tuning-color="plain"] svg`));
		assert.equal(await b.evaluate(`document.querySelector('${spaceGlyph(nested)} svg').innerHTML`), native);
		assert.equal(await b.text(spaceGlyph(space)), "🎮");
		assert.equal(await b.text(label(space)), "Espace de test");
		await b.reload();
		await b.wait(`document.querySelector('${spaceGlyph(space)}')?.textContent==='🎮'`);
		assert.deepEqual(mac.errors, []);
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await mac.close();
		await page.close(ctx);
	}
});

test(
	"Spaces: a suggestion previews privately and a second reader keeps the default icon of the same space",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const guest = await Browser.start();
		try {
			const shared = await makeSpace(page, "Studio");
			const hidden = await makeSpace(page, "Private space");
			await language(page, "en");
			const { id, path } = await offer(
				page,
				`return await tools.edikabe__tuning__tools__propose({theme:'neon',folders:[{workspace:'${shared}',symbol:'⭐'},{workspace:'${hidden}',color:'iris'}]})`,
			);
			const card = "[data-tuning-review]";
			const glyph = spaceGlyph(shared);
			await b.wait(shown(`${card} [data-tuning-space] svg`));
			assert.match(await b.text(card), /Space · Studio/);
			assert.match(await b.text(card), /Space · Private space/);
			const reader = await person(page.server, { name: "Reader", in: [id, shared], role: "viewer" }, ctx);
			await signIn(page, guest, reader, DESKTOP);
			await guest.open(`${page.origin}${path}`);
			await guest.wait(shown("[data-tuning-apply]:enabled"));
			await guest.wait(shown(`${glyph} svg`));
			assert.doesNotMatch(await guest.text(card), /Private space/);
			await b.click("[data-tuning-try]");
			await b.wait(`document.querySelector('${glyph}')?.textContent==='⭐'`);
			assert.ok(await guest.evaluate(shown(`${glyph} svg`)));
			await b.click("[data-tuning-apply]");
			await b.wait(shown("[data-tuning-undo]"));
			await b.reload();
			await b.wait(shown(glyph));
			assert.equal(await b.text(glyph), "⭐");
			await guest.open(`${page.origin}${ME}/sidebar`);
			await expandSettings(guest);
			await guest.wait(shown(`${glyph} svg`));
			await guest.wait(shown(selector));
			assert.equal(await guest.evaluate(`document.querySelector('${selector}').value`), shared);
			assert.doesNotMatch(await guest.text(selector), /Private space/);
			await guest.wait(shown('[data-tuning-chevrons][aria-checked="false"]'));
			await guest.wait(shown('[data-tuning-align][aria-checked="false"]'));
			assert.equal(await guest.evaluate(shown('[data-tuning-setting="plugins-sidebar"]')), false);
			assert.equal(await guest.text(label(shared)), "Studio");
			assert.equal(await b.text(label(shared)), "Studio");
			assert.deepEqual(guest.errors, []);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await guest.close();
			await page.close(ctx);
		}
	},
);
