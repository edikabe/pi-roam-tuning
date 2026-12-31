import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { themes } from "../src/appearance/themes.ts";
import { css, expandSettings, language, ME, plugins, scheme, select, shot, shown } from "./page.ts";

const marker = "[data-tuning-appearance]";
const filter = "[data-tuning-collection]";
const currentTheme = "[data-tuning-current-theme]";
test(
	"Gallery: browsing is temporary, selection persists, translations and compact layout follow the device",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			// Exercise a HiDPI desktop before switching to the phone viewport.
			await b.call("Emulation.setDeviceMetricsOverride", {
				width: DESKTOP.width,
				height: DESKTOP.height,
				deviceScaleFactor: 2,
				mobile: false,
			});
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await scheme(page, "dark");
			await b.wait(shown(`${filter}[aria-label="Theme collection"]`));
			await select(page, filter, "themeCreative");
			await b.wait(shown('[data-skin="lavender"]'));
			assert.equal(await b.text(currentTheme), "Pi Roam");
			assert.equal(await b.evaluate(`document.querySelector('${marker}').dataset.tuningAppearance`), "native");
			await b.click('[data-skin="lavender"]');
			await b.click('[data-corner="soft"]');
			await b.reload();
			await b.wait(shown('[data-skin="lavender"][aria-pressed="true"]'));
			assert.equal(await b.evaluate(`document.querySelector('${filter}').value`), "themeCreative");
			await b.settled('[data-skin="lavender"]');
			await b.evaluate("document.fonts.ready.then(()=>true)");
			await b.click('[data-skin="lavender"]');
			await shot(page, "settings-en");
			assert.equal(await b.text(currentTheme), "Lavender");
			await language(page, "fr");
			await b.wait(shown(`${filter}[aria-label="Collection de thèmes"]`));
			await b.wait(`document.querySelector('${currentTheme}').textContent==='Lavande'`);
			await b.settled('[data-skin="lavender"]');
			await shot(page, "settings-fr");
			await b.click('[data-swatch="iris"]');
			await select(page, filter, "themeNature");
			await b.click('[data-skin="lagoon"]');
			await b.wait(`!!document.querySelector('[data-tuning-appearance="lagoon"][data-accent="iris"]')`);
			assert.equal(await css(page, '[data-tuning-tab="appearance"]', "color"), "rgb(196, 164, 255)");
			await b.click('[data-swatch="auto"]');
			await b.wait(`!!document.querySelector('[data-tuning-appearance="lagoon"][data-accent="auto"]')`);
			assert.equal(await css(page, '[data-tuning-tab="appearance"]', "color"), "rgb(61, 228, 211)");
			await b.size(PHONE);
			// Pi mounts new controls for its phone dialog. Don't select on the outgoing desktop one.
			await b.wait(shown("[data-tuning-jump]"));
			await b.settled("[data-tuning-jump]");
			await b.settled(filter);
			assert.equal(await b.text(currentTheme), "Lagon");
			await select(page, filter, "themeAll");
			await b.wait(shown('[data-skin="terminal"]'));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-skin]').length`), 20);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-skin][aria-pressed="true"]').length`), 1);
			assert.ok(
				await b.evaluate(
					`[...document.querySelectorAll('[data-skin]')].every(e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().right<=innerWidth)`,
				),
			);
			await shot(page, "themes-phone");
			await b.click('[data-skin="coffee"]');
			await b.wait(shown('[data-skin="coffee"][aria-pressed="true"]'));
			assert.equal(await b.text(currentTheme), "Café");
			await b.reload();
			await b.wait(shown('[data-skin="coffee"][aria-pressed="true"]'));
			assert.equal(await b.evaluate(`document.querySelector('${filter}').value`), "themeWarm");
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test("Gallery: every custom palette matches its thumbnail in light and dark mode", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		await language(page, "fr");
		await page.open(`${ME}/appearance`);
		await expandSettings(page.browser);
		await select(page, filter, "themeAll");
		await b.wait(shown('[data-skin="terminal"]'));
		for (const mode of ["dark", "light"] as const) {
			await scheme(page, mode);
			await shot(page, `themes-${mode}`);
			const colors = new Set<string>();
			for (const name of themes.slice(1)) {
				const tile = `[data-skin="${name}"]`;
				await b.click(tile);
				await b.wait(`!!document.querySelector('[data-tuning-appearance="${name}"]')`);
				const ink = await css(page, `${tile} i:nth-child(2)`, "background-color");
				const canvas = await css(page, `${tile} > span:first-child`, "background-color");
				assert.equal(await css(page, '[data-tuning-tab="appearance"]', "color"), ink, `${mode}: ${name}`);
				assert.equal(
					await css(page, '[data-tuning-tab="appearance"]', "background-color"),
					canvas,
					`${mode}: ${name}`,
				);
				colors.add(canvas);
			}
			assert.equal(colors.size, themes.length - 1);
		}
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
