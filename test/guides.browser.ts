import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { language, plugins, shown } from "./page.ts";

test(
	"Both local guides open from Tuning’s plugin page on desktop and phone without fetching GitHub",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			for (const [locale, topic, viewport, end] of [
				["en", "user-guide", DESKTOP, "Undo changes"],
				["fr", "guide-utilisateur", PHONE, "Revenir en arrière"],
			] as const) {
				await language(page, locale);
				await b.size(viewport);
				await page.open("/-/plugin/edikabe.tuning?app=pi.chrome.plugins");
				const row = `[data-chrome-plugin-topic="${topic}"]`;
				await b.wait(shown(row));
				await b.click(row);
				const body = `[data-chrome-plugin-topic-view="${topic}"] [data-chrome-plugin-text="topic"]`;
				await b.wait(shown(`${body} h1`));
				await b.wait(shown(`${body} a[href$="/docs/screenshots/index-${locale}.png"]`));
				assert.equal(await b.text(`${body} h2`), locale === "fr" ? "Sommaire" : "Contents");
				assert.equal(await b.text(`${body} h2:last-of-type`), end);
			}
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
