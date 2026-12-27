import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { words } from "../src/assistant/messages.ts";
import { messages } from "../src/messages.ts";
import { paletteMessages } from "../src/palette.ts";

for (const source of [messages, paletteMessages, words])
	test(`${source.namespace}: English and French have matching keys and signatures`, () => {
		const catalogs = source.translations;
		assert.deepEqual(
			catalogs.map((c) => c.locale),
			["en", "fr"],
		);
		const [en, fr] = catalogs.map((c) => c.messages);
		assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
		for (const [key, value] of Object.entries(en)) {
			const other = fr[key];
			assert.equal(typeof value, typeof other, key);
			if (typeof value === "function" && typeof other === "function") {
				assert.equal(value.length, other.length, key);
			} else assert.ok(typeof value === "string" && value.trim() && typeof other === "string" && other.trim(), key);
		}
	});

test("the switch follows language changes and defaults to English", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = language("en");
	const t = messages.reading(() => current);
	assert.equal(t("label"), "Keep the sidebar in all apps");
	assert.equal(t("myPlugins"), "My plugins");
	assert.equal(t("pluginLabel", "Bambu Lab"), "Bambu Lab");
	current = language("fr-CA");
	assert.match(t("label"), /barre latérale/);
	assert.equal(t("myPlugins"), "Mes plugins");
	assert.equal(t("pluginLabel", "Bambu Lab"), "Bambu Lab");
	current = language("de");
	assert.equal(t("label"), "Keep the sidebar in all apps");
});
