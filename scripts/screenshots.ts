// PI_ROAM_BROWSER_TESTS=1 node --import @earendil-works/pi-roam/v1/testing/register --test scripts/screenshots.ts.
// A temporary Pi, the test model and sample data only. Never open a personal profile.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { type Browser, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import {
	go,
	language,
	ME,
	makeDocument,
	makeProject,
	makeSession,
	plugins,
	scheme,
	select,
	shown,
} from "../test/page.ts";

const output = process.env.TUNING_GUIDE ?? join(import.meta.dirname, "../docs/screenshots");
const desktop = { width: 1440, height: 1460, phone: false };
const panel = "[data-tuning-panel]";
const section = "[data-tuning-section]";
const text = {
	en: {
		name: "🚆 Trip to Lyon",
		extra: "Weekend ideas",
		turns: [
			["Which station should I leave from?", "Leave from Paris Gare de Lyon. Your train arrives at Lyon Part-Dieu."],
			["What should I see first?", "Start at the **Parc de la Tête d’Or**. Walk along the Rhône on your way back."],
			["Where can I see the sunset?", "Head up to Fourvière for a view over the city."],
		],
	},
	fr: {
		name: "🚆 Séjour à Lyon",
		extra: "Idées de week-end",
		turns: [
			["De quelle gare dois-je partir ?", "Pars de Paris Gare de Lyon. Ton train arrive à Lyon Part-Dieu."],
			["Que visiter en premier ?", "Commence par le **parc de la Tête d’Or**. Au retour, longe les quais du Rhône."],
			["Où voir le coucher du soleil ?", "Monte à Fourvière pour profiter de la vue sur la ville."],
		],
	},
};

async function settle(b: Browser) {
	await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
	await b.evaluate(
		`document.fonts.ready.then(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))).then(()=>true)`,
	);
}

async function resize(b: Browser, width = desktop.width, height = desktop.height) {
	await b.call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: false });
}

// Clip to the actual controls, not a hard-coded screen position. A missing or
// clipped panel must fail the capture instead of producing a misleading guide.
async function capture(b: Browser, name: string, selector: string, pad = 12, center = true) {
	await b.wait(shown(selector));
	if (center)
		await b.evaluate(`document.querySelector('${selector}').scrollIntoView({block:'center',behavior:'instant'})`);
	await settle(b);
	const box = await b.box(selector);
	const x = Math.max(0, Math.floor(box.x) - pad),
		y = Math.max(0, Math.floor(box.y) - pad);
	const { w, h } = await b.evaluate<{ w: number; h: number }>(`({w:innerWidth,h:innerHeight})`);
	const width = Math.min(w, Math.ceil(box.x + box.width) + pad) - x,
		height = Math.min(h, Math.ceil(box.y + box.height) + pad) - y;
	assert.ok(height >= box.height - 2 && width >= box.width - 2, `${name} ${JSON.stringify(box)}`);
	await save(b, name, { x, y, width, height });
}

async function save(b: Browser, name: string, rect: { x: number; y: number; width: number; height: number }) {
	const { data } = (await b.call("Page.captureScreenshot", {
		format: "png",
		clip: { ...rect, scale: 1 },
	})) as { data: string };
	await writeFile(join(output, `${name}.png`), Buffer.from(data, "base64"));
}
for (const locale of ["en", "fr"] as const)
	test(`Guide · ${locale}`, async () => {
		await mkdir(output, { recursive: true });
		const page = await openPage({ plugins, as: owner, viewport: desktop }, ctx);
		const b = page.browser;
		const shot = (name: string, selector = section, pad = 12, center = true) =>
			capture(b, `${name}-${locale}`, selector, pad, center);
		try {
			const copy = text[locale];
			const folder = await makeProject(page, "Studio");
			const doc = await makeDocument(page, folder);
			await makeSession(page, undefined, copy.extra);
			const id = await makeSession(
				page,
				copy.turns.map(([, answer]) => answer),
				copy.name,
			);
			await language(page, locale);
			const thread = `/at/w/${id}?app=pi.coding.app`;
			const fullThread = `document.querySelectorAll('[data-transcript-answer="final"]').length===${copy.turns.length}`;
			const overview = async (name: string) => {
				await resize(b, 1110, 810);
				await b.wait(fullThread);
				await b.settled("[data-message]");
				await settle(b);
				// Omit both the account header and the model picker in the composer.
				await save(b, `${name}-${locale}`, { x: 0, y: 40, width: 1110, height: 552 });
			};
			await page.open(thread);
			await scheme(page, "dark");
			for (const [i, [question]] of copy.turns.entries()) {
				await b.wait(shown("[data-message]"));
				await b.type("[data-message]", question);
				await b.click("[data-composer-send]:not(:disabled)");
				await b.wait(`document.querySelectorAll('[data-transcript-answer="final"]').length===${i + 1}`);
			}
			await page.open(thread);
			await overview("before");
			await resize(b);
			await page.open(ME);
			await b.wait(shown('[data-tuning-status="off"]'));
			await select(page, "[data-tuning-collection]", "themeCreative");
			await b.click('[data-skin="lavender"]');
			await b.click('[data-corner="soft"]');
			await select(page, "[data-tuning-collection]", "themeAll");
			await shot("themes", "section:has(> div > select[data-tuning-collection])");
			await scheme(page, "light");
			await select(page, "[data-tuning-collection]", "themeNature");
			await b.click('[data-skin="matcha"]');
			await go(page, "typography");
			await select(page, '[data-tuning-size="chat"]', "large");
			await select(page, '[data-tuning-font="rail"]', "system");
			await select(page, '[data-tuning-font="chat"]', "serif");
			await page.open(thread);
			await overview("matcha");
			await resize(b);
			await page.open(ME);
			await go(page, "typography");
			await select(page, '[data-tuning-font="chat"]', "native");
			await go(page, "appearance");
			await select(page, "[data-tuning-collection]", "themeCreative");
			await b.click('[data-skin="lavender"]');
			await scheme(page, "dark");
			await go(page, "conversations");
			await b.click('[data-width-option="wide"]');
			await b.click('[data-tuning-highlight="conversations"]');
			await b.click('[data-tuning-reading-times="always"]');
			for (const field of ["index", "marks", "resume", "breadcrumbs", "zen"])
				await b.click(`[data-tuning-reading-${field}]`);

			await b.click("[data-tuning-reading-apply]");
			await go(page, "sidebar");
			await b.click('[data-tuning-highlight="sidebar"]');
			await b.click('button[data-tuning-color="iris"]');
			await b.click('[data-tuning-icon="🚀"]');
			await b.wait(shown("[data-tuning-clear]"));
			await shot("folder", "div:has(> div > select[data-tuning-project]):has(> fieldset)");
			await b.click('[data-tuning-mode="grouped"]');
			await b.click('[data-tuning-option="recent"] input');

			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown("[data-tuning-grouped]"));
			await go(page, "dock");
			await select(page, "[data-tuning-source]", folder);
			await select(page, "[data-tuning-add]", `thing:${doc}`);
			await b.wait(shown(`[data-tuning-pin="${doc}"]`));
			await b.click(`[data-tuning-pin="${doc}"] [data-tuning-up]`);
			await shot("dock");
			await go(page, "sync");
			await b.click('[data-sync-action="start"]');
			await b.wait(shown("[data-sync-confirm]"));
			await shot("sync", panel, 4);
			await b.click("[data-sync-cancel]");
			await page.open(thread);
			const title = "[data-tuning-index-toggle]";
			await b.wait(shown(title));
			for (const kind of ["question", "answer"]) {
				const button = `[data-tuning-mark="${kind}"]`;
				await b.click(button);
				await b.wait(shown(`${button}[aria-pressed=true]`));
			}

			const item = `[data-coding-item="${folder}"]`;
			const box = await b.box(item);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 25, y: box.y + 12 });
			await b.settled(`${item} [data-coding-more]`);
			await b.click(`${item} [data-coding-more]`);
			const add = '[data-coding-action="edikabe.tuning.add-favorite"]';
			await b.wait(shown(add));

			await b.click(add);
			await b.wait(`!document.querySelector('[data-coding-menu]')`);
			await b.wait(shown(`[data-tuning-bookmark="${folder}"]`));
			await b.click(`[data-coding-fold="${folder}"]`);
			await b.wait(shown(`[data-tuning-group="resources:${folder}"]`));
			await b.click(`[data-tuning-group="resources:${folder}"] > button`);
			await b.wait(shown(`[data-coding-item="${doc}"]`));
			await overview("after");
			await b.size(PHONE);
			await b.settled(title);
			await b.click(title);
			await b.wait(shown('[data-tuning-bookmark="answer"]'));
			await b.settled("[data-tuning-index]");
			await shot("index", "[data-tuning-index]", 0, false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	});
