import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, Browser, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { defaultReading, type Reading } from "../src/reading/options.ts";
import { css, expandSettings, go, language, ME, plugins, shot, shown, signIn } from "./page.ts";

const path = `${ME}/conversations`;
const index = "[data-tuning-reading-index]";
const toggle = "[data-tuning-index-toggle]";
const times = (value: Reading["times"]) => `[data-tuning-reading-times="${value}"]`;
const breadcrumbs = "[data-tuning-reading-breadcrumbs]";
const resume = "[data-tuning-reading-resume]";
const zen = "[data-tuning-reading-zen]";
const preview = "[data-tuning-reading-preview]";
const apply = "[data-tuning-reading-apply]";
const on = '[data-tuning-status="on"]';
const off = '[data-tuning-status="off"]';

async function checkSaved(b: Browser, options = defaultReading) {
	await expandSettings(b);
	await b.wait(shown(`${index}[aria-checked="${options.mode !== "native"}"]`));
	await b.wait(shown(`${times(options.times)}[aria-pressed="true"]`));
	await b.wait(shown(`${breadcrumbs}[aria-checked="${options.breadcrumbs}"]`));
	await b.wait(shown(`${resume}[aria-checked="${options.resume === true}"]`));
	await b.wait(shown(`${zen}[aria-checked="${options.zen}"]`));
	await b.wait(`!document.querySelector('${apply}')`);
}

async function reset(b: Browser) {
	await b.click("[data-tuning-reset]");
	await b.click("[data-tuning-confirm]");
	await checkSaved(b);
}

test(
	"Reading preview: navigate, change language in place, cancel, apply and reset on this device",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await language(page, "en");
			await page.open(path);
			await b.wait(shown(off));
			await checkSaved(b);
			assert.equal(await b.evaluate(shown(toggle)), false);
			assert.equal(await b.evaluate(shown(`${preview} time`)), false);
			assert.ok(await b.evaluate(shown(`${preview} details[open]`)));
			assert.match(await b.text("[data-tuning-reading-editor]"), /Remember reading position/);
			assert.match(await b.text("[data-tuning-reading-editor]"), /Keep reading position/);
			await b.click(resume);
			await b.click(index);
			await b.wait(shown(toggle));
			assert.equal(await b.text(toggle), "Trip to Lyon");
			await b.click(toggle);
			await b.wait(shown('[data-tuning-index][aria-label="Question index"]'));
			await b.click('[data-tuning-question="1"]');
			await b.wait(`!document.querySelector('[data-tuning-index]')`);
			assert.match(await b.text(`${preview} [data-current]`), /Lyon Part-Dieu/);
			await b.click(times("always"));
			assert.equal(await css(page, `${preview} time`, "opacity"), "1");
			await b.click(breadcrumbs);
			await b.click(zen);
			await b.wait(shown(`${preview} details:not([open])`));
			await b.click(`${preview} summary`);
			await b.wait(shown(`${preview} code`));
			assert.match(await b.text(preview), /Global › Travel ›\s*Trip to Lyon/);
			await language(page, "fr");
			await b.wait(`document.querySelector('${toggle}').textContent.includes('Séjour à Lyon')`);
			assert.match(await b.text("[data-tuning-reading-editor]"), /Mémoriser la position de lecture/);
			assert.match(await b.text("[data-tuning-reading-editor]"), /Stabiliser la lecture/);
			await b.wait(shown(`${resume}[aria-checked="true"]`));
			assert.match(await b.text(preview), /Global › Voyages ›\s*Séjour à Lyon/);
			await b.click(toggle);
			await b.wait(shown('[data-tuning-index][aria-label="Sommaire des questions"]'));
			await b.click('[data-tuning-question="0"]');
			await b.wait(`!document.querySelector('[data-tuning-index]')`);
			assert.match(await b.text(`${preview} [data-current]`), /Paris Gare de Lyon/);
			await b.evaluate(`document.querySelector('[data-tuning-reading-editor]').scrollIntoView({block:'center'})`);
			await b.settled(preview);
			await shot(page, "reading-settings-fr");
			await b.click("[data-tuning-reading-cancel]");
			await checkSaved(b);
			await b.click(index);
			await reset(b);
			await b.click(index);
			await b.reload();
			await b.wait(shown(off));
			await checkSaved(b);
			await b.click(times("hover"));
			await b.click(zen);
			assert.equal(await css(page, `${preview} time`, "opacity"), "0");
			await b.click(`${preview} button[aria-pressed="false"]`);
			await b.wait(shown(`${preview} button[aria-pressed="true"]`));
			await b.click(breadcrumbs);
			assert.equal(await css(page, `${preview} time`, "opacity"), "1");
			await b.click(apply);
			await b.reload();
			await b.wait(shown(off));
			await checkSaved(b, { mode: "native", breadcrumbs: true, times: "hover", zen: true });
			await reset(b);
			await b.reload();
			await b.wait(shown(off));
			await checkSaved(b);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Reading sync: import only applied choices, discard stale previews and keep the original device profile",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const first = page.browser;
		const second = await Browser.start();
		try {
			await page.open(path);
			await first.wait(shown(off));
			await expandSettings(first);
			await first.click(index);
			await first.click(apply);
			const local: Reading = { ...defaultReading, mode: "outline" };
			await checkSaved(first, local);
			await first.click(zen);
			await go(page, "sync");
			await first.click('[data-sync-action="start"]');
			await first.click("[data-sync-confirm]");
			await first.wait(shown(on));
			await go(page, "conversations");
			await signIn(page, second, page.as, PHONE);
			await second.open(`${page.origin}${path}`);
			await second.wait(shown(on));
			await checkSaved(second, local);
			await first.click(index);

			await second.click(times("always"));
			await second.click(breadcrumbs);
			await second.click(zen);
			await second.click(resume);
			assert.ok(await first.evaluate(shown(`${index}[aria-checked="false"]`)));
			assert.ok(
				await second.evaluate(
					`(()=>{const e=document.querySelector('[data-tuning-reading-editor]');return e.scrollWidth<=e.clientWidth+1})()`,
				),
			);
			await second.click(apply);
			await checkSaved(first, { mode: "outline", breadcrumbs: true, times: "always", zen: true, resume: true });
			await reset(first);
			await checkSaved(second);
			await go(page, "sync");
			await first.click('[data-sync-action="stop"]');
			await first.click("[data-sync-confirm]");
			await first.wait(shown(off));
			await expandSettings(first);
			await second.wait(shown(off));
			await go(page, "conversations");
			await checkSaved(first, local);
			await checkSaved(second);
			assert.deepEqual(first.errors, []);
			assert.deepEqual(second.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await second.close();
			await page.close(ctx);
		}
	},
);
