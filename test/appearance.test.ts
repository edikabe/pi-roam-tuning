import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue, createLanguage } from "@earendil-works/pi-roam/v1";
import { accents, appearance, choice, corners, defaults, fonts, sizes } from "../src/appearance/options.ts";
import { themes } from "../src/appearance/themes.ts";
import { messages } from "../src/messages.ts";
import { navigation, tabs } from "../src/navigation.ts";

const enums = {
	theme: themes,
	accent: accents,
	corners,
	docsFont: fonts,
	chatFont: fonts,
	railFont: fonts,
	chatSize: sizes,
	railSize: sizes,
};
test("The new appearance record is isolated, opt-in except for docs, and keeps Pi's native theme", () => {
	assert.equal(appearance.name, "edikabe.tuning.appearance");
	assert.equal(appearance.stored?.version, 1);
	assert.deepEqual(appearance.initial, {
		theme: "native",
		accent: "auto",
		corners: "native",
		docsFont: "ui",
		chatFont: "native",
		railFont: "native",
		chatSize: "native",
		railSize: "native",
		highlight: false,
		distinguish: false,
		reduceMotion: false,
	});
});
test("Each supported theme, accent, radius, typeface and scale is valid independently, never custom CSS", () => {
	const schema = appearance.stored?.schema;
	assert.ok(schema);
	for (const [key, options] of Object.entries(enums)) {
		assert.equal(new Set(options).size, options.length);
		for (const value of options) {
			assert.equal(checkValue(schema, { ...defaults, [key]: value }), undefined, `${key}:${value}`);
			assert.equal(choice(options, value), value);
		}
		for (const invalid of ["", "__proto__", "url(https://example.org)", "1rem;display:none", "stale"]) {
			assert.ok(checkValue(schema, { ...defaults, [key]: invalid }), key);
			assert.equal(choice(options, invalid), undefined);
		}
	}
	assert.ok(checkValue(schema, {}));
	assert.ok(checkValue(schema, null));
});
test("Motion, active-session highlight and own-message tint are independent strict switches", () => {
	const schema = appearance.stored?.schema;
	assert.ok(schema);
	for (const key of ["reduceMotion", "highlight", "distinguish"]) {
		assert.equal(checkValue(schema, { ...defaults, [key]: true }), undefined);
		for (const invalid of ["true", 1, null]) assert.ok(checkValue(schema, { ...defaults, [key]: invalid }));
	}
});
test("Preference routing: home, every category, old project links and the dock gear", () => {
	const read = (...piece: string[]) => navigation(piece, true, true, true);
	assert.equal(read().active, "appearance");
	assert.deepEqual(read().available, tabs);
	for (const tab of tabs) assert.equal(read(tab).active, tab);
	assert.deepEqual(read("sidebar", "workspace-2"), read("workspace-2"));
	assert.equal(read("workspace-2").project, "workspace-2");
	assert.equal(read("dock").project, undefined);
	assert.equal(read("appearance", "ignored").project, undefined);
});
test("Hidden pages are inaccessible via a stale address, without hiding documentation or permitted shortcuts", () => {
	assert.equal(navigation(["tweaks"], true, false, false).active, "tweaks");
	assert.equal(navigation(["tweaks"], false, true, true).active, "appearance");
	const limited = navigation(["sidebar", "workspace-2"], false, false, false);
	assert.deepEqual(limited, {
		active: "appearance",
		available: ["appearance", "typography", "assistant", "sync"],
		project: undefined,
	});
	assert.equal(navigation(["dock"], false, true, false).active, "dock");
	assert.equal(navigation(["dock"], true, false, true).active, "dock");
	assert.equal(navigation(["dock"], true, false, false).active, "appearance");
	assert.equal(navigation(["conversations"], true, false, false).active, "conversations");
});
test("The active section and its controls follow the current locale with English fallback", () => {
	const lang = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = lang("it");
	const t = messages.reading(() => current);
	assert.equal(t("typography"), "Typography");
	assert.equal(t("docsTitle"), "Plugin documentation");
	current = lang("fr");
	assert.equal(t("typography"), "Typographie");
	assert.equal(t("docsTitle"), "Documentation des plugins");
});

test("Corner presets keep their stored IDs and explain their scope in both languages", () => {
	assert.deepEqual(corners, ["native", "square", "soft", "round"]);
	const lang = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = lang("en");
	const t = messages.reading(() => current);
	assert.equal(t("corners"), "Corner rounding");
	assert.deepEqual(
		corners.map((key) => t(key)),
		["Pi Roam", "Square", "Soft", "Rounded"],
	);
	assert.match(t("cornerHint"), /buttons.*input fields.*menus.*sidebar.*message bubbles.*Switches/);
	current = lang("fr");
	assert.equal(t("corners"), "Arrondi des coins");
	assert.deepEqual(
		corners.map((key) => t(key)),
		["Pi Roam", "Droits", "Adoucis", "Arrondis"],
	);
	assert.match(t("cornerHint"), /boutons.*champs de saisie.*menus.*barre latérale.*bulles.*interrupteurs/);
});
