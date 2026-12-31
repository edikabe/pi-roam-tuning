import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { words } from "../src/assistant/messages.ts";
import { messages } from "../src/messages.ts";
import { groupMessages } from "../src/organization/messages.ts";
import { paletteMessages } from "../src/palette.ts";
import { readingLabels } from "../src/reading/labels.ts";
import { navigationLabels } from "../src/reading/messages.ts";
import { pathLabels } from "../src/reading/path-labels.ts";
import { syncMessages } from "../src/sync/messages.ts";

for (const source of [
	messages,
	paletteMessages,
	words,
	syncMessages,
	groupMessages,
	readingLabels,
	navigationLabels,
	pathLabels,
])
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
	const layout = groupMessages.reading(() => current);
	assert.match(layout("bubbles"), /speech bubble/);
	assert.equal(layout("pixels", "12"), "12 px");
	const t = messages.reading(() => current);
	assert.equal(t("label"), "Keep the sidebar in all apps");
	assert.equal(t("myPlugins"), "My plugins");
	assert.match(t("alignHint"), /with or without a leading emoji.*touchscreens/);
	assert.equal(t("pluginLabel", "Bambu Lab"), "Bambu Lab");
	current = language("fr-CA");
	assert.match(layout("bubbles"), /bulle/);
	assert.equal(layout("pixels", "12"), "12 px");
	assert.match(t("label"), /barre latérale/);
	assert.equal(t("myPlugins"), "Mes plugins");
	assert.match(t("alignHint"), /avec ou sans emoji.*écran tactile/);
	assert.equal(t("pluginLabel", "Bambu Lab"), "Bambu Lab");
	current = language("de");
	assert.equal(t("label"), "Keep the sidebar in all apps");
});

test("Both guides name the actual sync and space controls, optional companion and shared roadmap", () => {
	for (const locale of ["en", "fr"]) {
		const lang = createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
		const t = syncMessages.reading(() => lang);
		const panel = messages.reading(() => lang);
		const groups = groupMessages.reading(() => lang);
		const reading = readingLabels.reading(() => lang);
		const navigation = navigationLabels.reading(() => lang);
		const doc = readFileSync(new URL(locale === "en" ? "../README.md" : "../README.fr.md", import.meta.url), "utf8");
		for (const text of [
			`Tuning → ${panel("sync")}`,
			t("start"),
			t("save"),
			t("on"),
			t("stop"),
			reading("title"),
			reading("outline"),
			reading("apply"),
			reading("zen"),
			reading("resume"),
			reading("times"),
			reading("breadcrumbs"),
			navigation("earlier"),
			navigation("details"),
			groups("title"),
			groups("collapseAll"),
			groups("collapseBranch"),
			groups("expandBranch"),
			groups("remember"),
			groups("foldResources"),
			"edikabe.tuning.collapse-all",
			groups("grouped"),
			groups("apply"),
			groups("bubbles"),
			groups("indent"),
			groups("resetIndent"),
			groups("insetFolders"),
			groups("add"),
			groups("remove"),
			panel("pulseStyle"),
			panel("showChevrons"),
			panel("alignSessions"),
			panel("editSpace"),
			panel("clearSpace"),
			"edikabe.spaces",
			"TUNING_SPACES",
			"pi.preferences",
			"edikabe.tuning.profile",
			"https://github.com/edikabe/pi-roam-tuning/blob/main/ROADMAP.md",
		])
			assert.ok(doc.includes(text), `${locale}: ${text}`);
	}
});
