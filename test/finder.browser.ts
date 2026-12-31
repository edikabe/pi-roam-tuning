import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, language, ME, plugins, ROOT, shot, shown, sourceOnly } from "./page.ts";

const pulse = process.env.TUNING_PULSE;
const input = "[data-tuning-finder] input";
const back = "[data-finder-results]";
const goal = "[data-finder-mode=byGoal]";
test(
	"browse both views, switch language and jump to a real setting without toggling it",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: pulse ? [...plugins, pulse] : plugins, as: owner, viewport: DESKTOP },
			ctx,
		);
		const b = page.browser;
		try {
			await language(page, "en");
			await page.open(ME);
			await b.wait(shown(goal));
			assert.equal(await b.text(goal), "By goal");
			assert.equal(
				await b.evaluate("!!document.querySelector('[data-tuning-section],[data-tuning-reset],[data-tuning-tab]')"),
				false,
			);
			await shot(page, "finder-home");
			await b.click("[data-finder-card=sidebar]");
			await b.wait(shown("[data-tuning-section=sidebar]"));
			assert.equal(await b.text("[data-tuning-heading] h2"), "Sidebar");
			await b.wait(shown('[data-finder-back][aria-label="Back to categories"] svg'));
			assert.equal(await b.text("[data-finder-back]"), "");
			assert.ok((await b.box("[data-finder-back]")).width <= 48);
			assert.ok((await b.box("[data-finder-bottom]")).width < (await b.box("[data-tuning-heading]")).width / 2);
			assert.equal(
				await b.evaluate(
					"getComputedStyle(document.querySelector('[data-tuning-heading]')).borderInlineStartWidth",
				),
				"0px",
			);
			await b.wait(shown('[data-finder-quick][placeholder="Search…"]'));
			const standalone = "[data-tuning-setting=plugins-sidebar]";
			await b.wait(shown(standalone));
			assert.ok(
				await b.evaluate(
					`(()=>{const row=document.querySelector('${standalone}').closest('li');const list=row.closest('ul');return getComputedStyle(list).borderBlockStartWidth==='0px'&&getComputedStyle(list).borderBlockEndWidth==='0px'&&getComputedStyle(row).listStyleType==='none'})()`,
				),
			);
			assert.equal(
				await b.evaluate(
					"!!document.querySelector('[data-settings-toggle=apps], [data-settings-group] [data-tuning-setting=plugins-sidebar]')",
				),
				false,
			);
			await shot(page, "finder-detail");
			assert.equal(
				await b.evaluate("document.querySelectorAll('[data-settings-toggle][aria-expanded=true]').length"),
				0,
			);
			await b.click("[data-settings-toggle=alignment]");
			await b.click("[data-settings-toggle=organization]");
			await b.wait(shown("[data-tuning-align]"));
			await b.wait(shown("[data-tuning-mode=grouped]"));
			await b.click("[data-me-close]");
			await page.open(ME);
			await b.wait(shown("[data-tuning-section=sidebar]"));
			await b.wait(shown("[data-tuning-align]"));
			await b.wait(shown("[data-tuning-mode=grouped]"));
			await b.click("[data-settings-bulk=open]");
			await b.wait(shown("[data-tuning-manual-unread]"));
			await b.click("[data-settings-bulk=close]");
			await b.wait(shown("[data-settings-toggle=activity][aria-expanded=false]"));
			assert.ok(await b.evaluate(shown(standalone)));
			await b.evaluate("document.querySelector('[data-finder-bottom]').scrollIntoView({block:'center'})");
			await shot(page, "finder-footer");
			await b.click("[data-finder-bottom]");
			await b.wait(shown(goal));
			assert.equal(await b.evaluate(shown("[data-tuning-section]")), false);
			const entry = pulse ? '[data-finder-entry*="tuning-pulse"]' : '[data-finder-entry*="manual-unread"]';
			await b.size(PHONE);
			await b.wait(shown("[data-tuning-section=sidebar]"));
			await b.click("[data-finder-back]");
			await b.wait(shown(goal));
			await b.click(goal);
			await b.click("[data-finder-card=unreadGoal]");
			await b.wait(shown(entry));
			await language(page, "fr");
			await b.wait(`document.querySelector('${goal}')?.textContent==='Par besoin'`);
			await b.type(input, pulse ? "pastille" : "non lus");
			await b.wait(shown(entry));
			await b.click(entry);
			await b.wait(
				shown(
					`${pulse ? "[data-tuning-pulse]" : "[data-tuning-manual-unread]"}[data-tuning-found][aria-checked=false]`,
				),
			);
			assert.equal(
				await b.evaluate("document.querySelectorAll('[data-settings-toggle][aria-expanded=true]').length"),
				1,
			);
			assert.equal(await b.text("[data-settings-bulk]"), "Tout déplier");
			await b.wait(shown('[data-finder-back][aria-label="Retour aux catégories"]'));
			assert.equal(await b.text("[data-finder-bottom]"), "Retour aux catégories");
			await shot(page, "finder-phone");
			await b.click(back);
			await b.wait(shown(entry));
			await b.type(input, "zzxy");
			await b.wait(shown("[data-tuning-finder] output"));
			await b.click("[data-finder-mode=bySection]");
			await b.click("[data-tuning-finder] > button");
			await b.type(input, "marque-pages");
			await b.click('[data-finder-entry*="reading-marks"]');
			await b.wait(shown("[data-tuning-reading-index][data-tuning-found][aria-checked=false]"));
		} finally {
			await page.close(ctx);
		}
	},
);

const previous = process.env.TUNING_FINDER_PREVIOUS;
if (previous)
	test("navigation memory is independent from profile data: A → B → A", { skip: BROWSER_SKIP }, async () => {
		const dir = await mkdtemp(join(tmpdir(), "tuning-finder-rollback-"));
		try {
			await cp(previous, dir, { recursive: true, filter: sourceOnly });
			const page = await openPage(
				{
					plugins: [dir],
					as: owner,
					viewport: DESKTOP,
					ownServer: "Exercise a private rollback only on this server",
				},
				ctx,
			);
			const b = page.browser;
			async function swap(source: string) {
				await b.open("about:blank");
				await rm(join(dir, "src"), { recursive: true });
				await cp(source, dir, { recursive: true, filter: sourceOnly });
				await page.server.apply(ctx);
				await page.open(ME);
			}
			try {
				await page.open(`${ME}/appearance`);
				await b.wait(shown("[data-tuning-status=off]"));
				await b.click("[data-skin=midnight]");
				await b.wait(shown("[data-skin=midnight][aria-pressed=true]"));
				await swap(ROOT);
				await b.wait(shown("[data-finder-card=appearance]"));
				await b.click("[data-finder-card=appearance]");
				await expandSettings(b);
				await b.wait(shown("[data-skin=midnight][aria-pressed=true]"));
				await b.click("[data-corner=soft]");
				await b.wait(shown("[data-corner=soft][aria-pressed=true]"));
				await b.click("[data-tuning-tab=sidebar]");
				await b.wait(shown("[data-tuning-section=sidebar]"));
				await page.open(ME);
				await b.wait(shown("[data-tuning-section=sidebar]"));
				await swap(previous);
				await page.open(`${ME}/appearance`);
				await b.wait(shown("[data-skin=midnight][aria-pressed=true]"));
				await b.wait(shown("[data-corner=soft][aria-pressed=true]"));
				assert.deepEqual(b.errors, []);
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});

test(
	"quick search switches sections, opens a folded group, and preserves the result list",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const field = "[data-finder-quick]";
		const key = (key: string) =>
			b.evaluate(
				`document.querySelector('${field}').dispatchEvent(new KeyboardEvent('keydown',{key:'${key}',bubbles:true,cancelable:true}))`,
			);
		try {
			await language(page, "en");
			await page.open(`${ME}/sidebar`);
			await b.wait(shown(field));
			await b.type(field, "zzxy");
			await b.wait(shown("[data-finder-hits] output"));
			await key("Escape");
			await b.wait(`!document.querySelector('[data-finder-hits]')`);
			await language(page, "fr");
			await b.wait(shown('[data-finder-quick][placeholder="Rechercher…"]'));
			await b.type(field, "sommaire");
			await b.wait(shown('[data-finder-hits] [data-finder-entry*="reading-index"]'));
			await shot(page, "quick-results");
			await key("Enter");
			await b.wait(shown("[data-tuning-reading-index][data-tuning-found][aria-checked=false]"));
			await b.click(back);
			await b.wait(shown(input));
			assert.equal(await b.evaluate(`document.querySelector('${input}').value`), "sommaire");
			await b.size(PHONE);
			await b.wait(shown(field));
			await b.type(field, "marquage");
			await b.wait(shown('[data-finder-hits] [data-finder-entry*="manual-unread"]'));
			await b.click('[data-finder-hits] [data-finder-entry*="manual-unread"]');
			await b.wait(shown("[data-tuning-manual-unread][data-tuning-found]"));
			assert.ok(await b.evaluate("document.querySelector('[data-tuning-heading]').scrollWidth<=innerWidth"));
			assert.deepEqual(b.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test("arrow keys keep focus and Enter opens a non-first hit in both searches", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	async function press(key: string) {
		await b.call("Input.dispatchKeyEvent", { type: "rawKeyDown", key, code: key });
		await b.call("Input.dispatchKeyEvent", { type: "keyUp", key, code: key });
	}
	const selected = (field: string, index: number) =>
		b.wait(
			`document.activeElement===document.querySelector('${field}')&&document.activeElement.getAttribute('aria-activedescendant')===document.querySelectorAll('[data-finder-entry]')[${index}]?.id&&document.querySelectorAll('[data-finder-entry]')[${index}]?.getAttribute('aria-selected')==='true'`,
		);
	try {
		await language(page, "en");
		await page.open(ME);
		await b.wait(shown(input));
		await b.type(input, "font");
		await b.wait(shown('[data-finder-entry*="font=chat"]'));
		await press("ArrowDown");
		await selected(input, 0);
		await press("ArrowDown");
		await selected(input, 1);
		await press("Enter");
		await b.wait(shown("[data-tuning-font=chat][data-tuning-found]"));
		const field = "[data-finder-quick]";
		await language(page, "fr");
		await b.wait(shown('[data-finder-quick][placeholder="Rechercher…"]'));
		await b.type(field, "police");
		await b.wait(shown('[data-finder-entry*="font=rail"]'));
		await press("ArrowUp");
		const count = await b.evaluate<number>(`document.querySelectorAll('[data-finder-entry]').length`);
		await selected(field, count - 1);
		await press("ArrowDown");
		await selected(field, 0);
		await press("Escape");
		await b.wait(`!document.querySelector('[data-finder-hits]')`);
		await b.type(field, "police");
		await press("ArrowDown");
		await selected(field, 0);
		await press("ArrowDown");
		await selected(field, 1);
		await press("ArrowDown");
		await selected(field, 2);
		await press("Enter");
		await b.wait(shown("[data-tuning-font=rail][data-tuning-found]"));
		assert.deepEqual(b.errors, []);
	} finally {
		await page.close(ctx);
	}
});
