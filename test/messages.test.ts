import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { messages } from "../messages.ts";

test("English and French have matching keys and text signatures", () => {
	const catalogs = messages.translations;
	assert.deepEqual(
		catalogs.map((c) => c.locale),
		["en", "fr"],
	);
	const [en, fr] = catalogs.map((c) => c.messages);
	assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
	for (const catalog of [en, fr])
		for (const value of Object.values(catalog)) assert.ok(typeof value === "string" && value.trim());
});

test("the switch follows language changes and defaults to English", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = language("en");
	const t = messages.reading(() => current);
	assert.equal(t("label"), "Keep the sidebar in all apps");
	current = language("fr-CA");
	assert.match(t("label"), /barre latérale/);
	current = language("de");
	assert.equal(t("label"), "Keep the sidebar in all apps");
});
