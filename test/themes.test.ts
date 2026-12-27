import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { collections, gallery, themeCollection, themes } from "../src/appearance/themes.ts";
import { messages } from "../src/messages.ts";

test("Themes keep the original IDs, each in exactly one collection; browsing never sets a theme", () => {
	assert.deepEqual(collections[0].items, ["native", "graphite", "midnight", "nord", "oled"]);
	assert.equal(collections.length, 4);
	assert.equal(new Set(themes).size, 20);
	assert.deepEqual(themeCollection("forest", "themeAll").items, themes);
	for (const group of collections) {
		assert.equal(group.items.length, 5);
		for (const id of group.items) {
			assert.equal(themeCollection(id), group);
			assert.equal(themeCollection(id, "stale"), group);
			for (const filter of gallery) assert.equal(themeCollection(id, filter.id), filter);
		}
	}
});
test("Theme and collection names are distinct in both languages and follow language changes", () => {
	const lang = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = lang("it");
	const t = messages.reading(() => current);
	for (const [locale, collection, theme] of [
		["it", "Warm tones", "Coffee"],
		["fr", "Tons chauds", "Café"],
		["en", "Warm tones", "Coffee"],
	] as const) {
		current = lang(locale);
		assert.equal(t("themeWarm"), collection);
		assert.equal(t("coffee"), theme);
		assert.equal(new Set(themes.map((id) => t(id))).size, themes.length);
		assert.equal(new Set(gallery.map(({ id }) => t(id))).size, gallery.length);
	}
});
// Contrast of sRGB colors, per WCAG 2.2. Test the shipped CSS, not a second list of swatches.
function luminance(hex: string) {
	const channels = [1, 3, 5]
		.map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
	return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a: string, b: string) {
	const x = luminance(a),
		y = luminance(b);
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test("Theme links on both surfaces and white labels on solid buttons meet 4.5:1 in both modes", () => {
	const css = readFileSync(new URL("../src/appearance/themes.module.css", import.meta.url), "utf8");
	const palettes = new Map(
		[...css.matchAll(/\.tile\[data-skin="(\w+)"\]\s*\{([^}]+)\}/g)].map(([, id, body]) => [id, body]),
	);
	assert.deepEqual([...palettes.keys()], themes);
	for (const [id, body] of palettes) {
		const pair = (key: string) => {
			const rule = body.split(`--tune-${key}:`)[1]?.split(";")[0];
			const colors = rule?.match(/#[a-f0-9]{6}/gi);
			assert.ok(colors?.length === 2, `${id} ${key}`);
			return colors;
		};
		const ink = pair("theme-ink");
		for (const layer of ["canvas", "surface"]) {
			const backgrounds = pair(layer);
			for (const i of [0, 1]) assert.ok(contrast(ink[i], backgrounds[i]) >= 4.5, `${id} ${layer} ${i}`);
		}
		if (id === "native") continue;
		const solid = body.match(/--tune-theme-solid:\s*(#[a-f0-9]{6})/i)?.[1];
		assert.ok(solid && contrast(solid, "#ffffff") >= 4.5, id);
	}
});

test("Each README lists the localized collections and embeds its own panel screenshot", () => {
	for (const locale of ["en", "fr"]) {
		const file = locale === "en" ? "README.md" : "README.fr.md";
		const lang = createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
		const t = messages.reading(() => lang);
		const readme = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
		for (const { id, items } of collections) {
			assert.ok(readme.includes(`| ${t(id)} | ${items.map((key) => t(key)).join(", ")} |`), `${file}: ${id}`);
		}
		const image = readme.match(/!\[([^\]]+)\]\((docs\/screenshots\/[^)]+)\)/);
		assert.ok(image, file);
		assert.ok(image[1].includes(t("lavender")), file);
		assert.equal(image[2], `docs/screenshots/settings-${locale}.png`);
		assert.ok(readme.includes(`[${image[0]}](https://github.com/edikabe/pi-roam-tuning/blob/main/${image[2]})`));
		const png = readFileSync(new URL(`../${image[2]}`, import.meta.url));
		assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
	}
});
