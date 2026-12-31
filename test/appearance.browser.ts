import assert from "node:assert/strict";
import { cp } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import {
	css,
	expandSettings,
	go,
	language,
	ME,
	makeSession,
	PANEL_READY,
	plugins,
	ROOT,
	scheme,
	select,
	shot,
	shown,
} from "./page.ts";

const marker = "[data-tuning-appearance]";
const plugin = "/-/plugin/edikabe.tuning?app=pi.chrome.plugins";
const readme = '[data-chrome-plugin-text="readme"]';
test(
	"Appearance: native theme, color, corners and motion follow the scheme and reset independently",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await language(page, "fr");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await scheme(page, "dark");
			await b.wait(shown('[data-tuning-tab="appearance"][aria-current="page"]'));
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-tuning-tab]').length`), 8);
			const canvas = '[data-skin="native"] span';
			const native = await css(page, "html", "--semantic-color-background-canvas");
			await b.click('[data-skin="midnight"]');
			await b.click('[data-swatch="iris"]');
			await b.click('[data-corner="round"]');
			await b.click("[data-tuning-motion]");
			await b.wait(`!!document.querySelector('[data-tuning-appearance="midnight"][data-reduce-motion]')`);
			await b.settled("[data-tuning-motion]");
			await shot(page, "appearance");
			assert.notEqual(await css(page, "html", "--semantic-color-background-canvas"), native);
			assert.equal(await css(page, "html", "--semantic-transition-movement-drawer-duration"), "0ms");
			assert.equal(await css(page, "html", "--semantic-dimension-radius-medium"), "1rem");
			assert.equal(await css(page, '[data-tuning-tab="appearance"]', "color"), "rgb(196, 164, 255)");
			await b.reload();
			await b.wait(shown('[data-swatch="iris"][aria-pressed="true"]'));
			await b.wait(shown('[data-tuning-motion][aria-checked="true"]'));
			await scheme(page, "light");
			await shot(page, "light");
			assert.equal(await css(page, '[data-tuning-tab="appearance"]', "color"), "rgb(103, 44, 173)");
			assert.equal(await css(page, canvas, "background-color"), "rgb(252, 252, 252)");
			await go(page, "conversations");
			await b.click('[data-width-option="wide"]');
			await b.click('[data-tuning-highlight="conversations"]');
			await go(page, "appearance");
			await b.click("[data-tuning-reset-look]");
			await b.click("[data-tuning-cancel]");
			assert.equal(await css(page, "html", "--semantic-dimension-radius-medium"), "1rem");
			await b.click("[data-tuning-reset-look]");
			await b.click("[data-tuning-confirm]");
			await b.wait(
				`!!document.querySelector('[data-tuning-appearance="native"][data-accent="auto"][data-corners="native"]:not([data-reduce-motion],[data-distinguish])')`,
			);
			assert.equal(await b.evaluate(`document.documentElement.dataset.colorScheme`), "light");
			await scheme(page, "dark");
			assert.equal(await css(page, "html", "--semantic-color-background-canvas"), native);
			await go(page, "conversations");
			await b.wait(shown('[data-width-option="wide"][aria-pressed="true"]'));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Appearance: plugin documentation uses UI by default while code stays monospace, including on mobile",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await page.open(plugin);
			await b.wait(shown(`${readme} code`));
			const code = await css(page, `${readme} code`, "font-family");
			// GitHub embeds the local PNG. Pi's Markdown reader presents its alt text as a link instead.
			const screenshot = `${readme} a[href$="/docs/screenshots/settings-en.png"]`;
			assert.ok(await b.evaluate(shown(screenshot)));
			assert.match(await b.text(screenshot), /Lavender/);
			await shot(page, "readme");
			assert.match(code, /mono/i);
			for (const el of ["p", "h1", "li"])
				assert.match(await css(page, `${readme} ${el}`, "font-family"), /Niphra Sans/);
			await page.open(ME);
			await go(page, "typography");
			await language(page, "fr");
			await b.wait(`document.querySelector('${PANEL_READY}').textContent.includes('Documentation des plugins')`);
			await select(page, '[data-tuning-font="docs"]', "system");
			await b.wait(`!!document.querySelector('${marker}[data-docs-font="system"]')`);
			assert.match(await css(page, "[data-tuning-docs-preview]", "font-family"), /system-ui/);
			await b.size(PHONE);
			await b.wait(shown("[data-tuning-jump]"));
			await shot(page, "phone");
			await go(page, "appearance");
			await shot(page, "phone-appearance");
			for (const tab of [
				"appearance",
				"conversations",
				"sidebar",
				"dock",
				"assistant",
				"sync",
				"typography",
			] as const) {
				await go(page, tab);
				assert.ok(
					await b.evaluate(
						`(()=>{const el=document.querySelector('${PANEL_READY}');return el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth;})()`,
					),
					tab,
				);
			}
			await select(page, '[data-tuning-font="docs"]', "native");
			await page.open(plugin);
			await b.wait(shown(`${readme} p`));
			assert.match(await css(page, `${readme} p`, "font-family"), /Niphra Serif/);
			assert.equal(await css(page, `${readme} code`, "font-family"), code);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Appearance: only the current session and my messages are marked; text settings are independent",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const session = await makeSession(page);
			await page.open(ME);
			await go(page, "typography");
			await select(page, '[data-tuning-font="chat"]', "serif");
			await select(page, '[data-tuning-size="chat"]', "larger");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await select(page, '[data-tuning-size="rail"]', "small");
			await go(page, "sidebar");
			await b.click('[data-tuning-highlight="sidebar"]');
			await go(page, "conversations");
			await b.click('[data-tuning-highlight="conversations"]');
			await go(page, "typography");
			await shot(page, "type");
			await page.open(`/at/w/${session}?app=pi.coding.app`);
			const row = `[data-coding-row="${session}"][aria-current="page"]`;
			const own = '[data-transcript-user="own"] > :first-child';
			const answer = "[data-transcript-markdown] p";
			await b.wait(shown("[data-message]"));
			await b.type("[data-message]", "Hello");
			await b.enter();
			await b.wait(shown(answer));
			await b.wait(shown(row));
			await b.settled(answer);
			await shot(page, "chat");
			const unit = Number.parseFloat(await css(page, "html", "font-size"));
			assert.ok(Math.abs(Number.parseFloat(await css(page, answer, "font-size")) - 1.25 * unit) < 0.05);
			assert.ok(
				Math.abs(Number.parseFloat(await css(page, `${row} [data-coding-row-name]`, "font-size")) - 0.8 * unit) <
					0.05,
			);
			assert.match(await css(page, `${row} [data-coding-row-name]`, "font-family"), /mono/i);
			assert.match(
				await b.evaluate<string>(`getComputedStyle(document.querySelector('${row}').parentElement).boxShadow`),
				/inset/,
			);
			assert.match(await css(page, own, "box-shadow"), /inset/);
			assert.match(await css(page, own, "font-family"), /Niphra Serif/);
			assert.match(await css(page, answer, "font-family"), /Niphra Serif/);
			assert.equal(await css(page, answer, "font-size"), await css(page, own, "font-size"));
			assert.equal(await css(page, answer, "box-shadow"), "none");
			assert.doesNotMatch(await css(page, "[data-message]", "font-family"), /Niphra Serif/);
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(
				`!!document.querySelector('${marker}[data-chat-font="native"][data-rail-font="native"]:not([data-highlight],[data-distinguish])')`,
			);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Appearance: unloading Tuning restores native documentation and palette without reloading the page",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [], as: owner, viewport: DESKTOP, ownServer: "Disable only the test instance of Tuning" },
			ctx,
		);
		const b = page.browser;
		try {
			// A plugin supplied in openPage's plugins array is required, not switchable.
			await cp(ROOT, join(page.server.userRoot, "tuning"), { recursive: true });
			await page.server.apply(ctx);
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-skin="oled"]'));
			const base = await css(page, "html", "--semantic-color-background-canvas");
			for (const name of ["graphite", "midnight", "nord", "oled"]) {
				await b.click(`[data-skin="${name}"]`);
				await b.wait(`!!document.querySelector('[data-tuning-appearance="${name}"]')`);
				assert.notEqual(await css(page, "html", "--semantic-color-background-canvas"), base);
			}
			await page.open(plugin);
			await b.wait(shown(`${readme} h1`));
			const toggle = "[data-chrome-plugin-switch-facts] [data-chrome-plugin-switch]";
			await b.wait(shown(toggle));
			assert.match(await css(page, `${readme} h1`, "font-family"), /Niphra Sans/);
			await b.click(toggle);
			await b.wait(`!document.querySelector('${marker}')`);
			await b.wait(shown(`${readme} h1`));
			assert.match(await css(page, `${readme} h1`, "font-family"), /Niphra Serif/);
			assert.equal(await css(page, "html", "--semantic-color-background-canvas"), base);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Corner presets preview the actual button shape, keep the hint accessible and leave switches alone",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const hint = "[data-tuning-corner-hint]";
		const group = "fieldset:has([data-corner])";
		const radii = `[...document.querySelectorAll('[data-corner] > span')].map(el=>getComputedStyle(el).borderTopLeftRadius)`;
		try {
			await language(page, "fr");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown(hint));
			await b.wait(shown(`${group}[aria-label="Arrondi des coins"]`));
			assert.ok(
				await b.evaluate(
					`document.getElementById(document.querySelector('${group}').getAttribute('aria-describedby'))===document.querySelector('${hint}')`,
				),
			);
			assert.match(await b.text(hint), /boutons.*interrupteurs/);
			assert.equal(await b.evaluate(`document.querySelectorAll('${group} input[type="range"]').length`), 0);
			const samples = await b.evaluate<string[]>(radii);
			assert.equal(samples.length, 4);
			assert.equal(new Set(samples).size, 4);
			assert.equal(samples[1], "0px");
			const full = await css(page, "html", "--semantic-dimension-radius-full");
			const preset = ["native", "square", "soft", "round"];
			for (const name of ["square", "soft", "native", "round"]) {
				const button = `[data-corner="${name}"]`;
				await b.click(button);
				await b.wait(shown(`${button}[aria-pressed="true"]`));
				await b.wait(`!!document.querySelector('${marker}[data-corners="${name}"]')`);
				assert.deepEqual(await b.evaluate<string[]>(radii), samples);
				assert.equal(
					await css(page, '[data-tuning-tab="appearance"]', "border-top-left-radius"),
					samples[preset.indexOf(name)],
				);
				assert.equal(await css(page, "html", "--semantic-dimension-radius-full"), full);
			}
			await shot(page, "corners");
			await language(page, "en");
			await b.wait(shown(`${group}[aria-label="Corner rounding"]`));
			assert.match(await b.text(hint), /buttons.*Switches/);
			await page.open(plugin);
			await b.wait(shown("[data-chrome-plugin-check-again]"));
			assert.equal(await css(page, "[data-chrome-plugin-check-again]", "border-top-left-radius"), samples[3]);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
