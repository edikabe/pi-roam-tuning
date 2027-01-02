import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { categories, colors, lineIcons, matchingSymbols, paletteMessages, symbols, tint } from "../src/palette.ts";
import { hasFolderStyle } from "../src/preferences.ts";
import { type FolderStyle, folders, shortcuts, sidebar, updateFolder, width } from "../src/settings.ts";

test("Only a chosen symbol or color marks a project as customized for the touch rail", () => {
	const empty: FolderStyle = { workspace: ids.workspace("home"), color: "plain", symbol: "" };
	assert.equal(hasFolderStyle(), false);
	assert.equal(hasFolderStyle(empty), false);
	for (const style of [
		{ ...empty, symbol: "🛠️" },
		{ ...empty, symbol: "line-lan" },
		{ ...empty, color: "mint" },
	] as const) {
		assert.equal(hasFolderStyle(style), true);
		assert.deepEqual(updateFolder([style], empty), []);
	}
});
test("Editing or clearing a project leaves the other project untouched", () => {
	const home: FolderStyle = { workspace: ids.workspace("home"), color: "sky", symbol: "🏠" };
	const work: FolderStyle = { workspace: ids.workspace("work"), color: "mint", symbol: "" };
	const prev = [home, work];
	const changed = updateFolder(prev, { ...home, color: "rose" });
	assert.deepEqual(changed, [work, { ...home, color: "rose" }]);
	assert.deepEqual(updateFolder(changed, { ...home, color: "plain", symbol: "" }), [work]);
	assert.deepEqual(prev, [home, work]);
});
test("0.1.0 opt-outs and the default width keep their original meaning", () => {
	assert.equal(sidebar.name, "edikabe.tuning.plugins-sidebar");
	assert.equal(sidebar.stored?.version, 1);
	assert.ok(sidebar.stored?.schema);
	assert.equal(checkValue(sidebar.stored.schema, false), undefined);
	assert.equal(width.initial, "normal");
	assert.ok(width.stored?.schema);
	assert.ok(checkValue(width.stored.schema, "huge"));
	assert.ok(folders.stored?.schema);
	assert.ok(checkValue(folders.stored.schema, [{ workspace: "home", color: "url(test)", symbol: "🪐" }]));
});
test("Default shortcuts differ from empty; storage rejects more than eight or a URL pin", () => {
	assert.equal(shortcuts.initial, null);
	assert.ok(shortcuts.stored?.schema);
	const schema = shortcuts.stored.schema;
	const pins = Array.from({ length: 8 }, (_, i) => ({ type: "app", id: `test.t${i}.app` }));
	for (const val of [null, [], pins]) assert.equal(checkValue(schema, val), undefined);
	for (const val of [
		[...pins, { type: "thing", id: "extra" }],
		[{ type: "url", id: "https://example.org" }],
		[{ type: "app", id: "https://example.org" }],
	])
		assert.ok(checkValue(schema, val));
});

test("The extended palette keeps all old folder styles and only accepts known IDs", () => {
	const schema = folders.stored?.schema;
	assert.ok(schema);
	assert.equal(folders.stored?.version, 1);
	const workspace = ids.workspace("project");
	for (const color of ["plain", "sky", "mint", "sand", "coral", "rose", "iris", "teal"]) {
		for (const symbol of ["", "💻", "🛠️", "🧪", "🏠", "☁️", "🚀", "🎨", "🎮", "🖨️", "📦", "⭐"]) {
			assert.equal(checkValue(schema, [{ workspace, color, symbol }]), undefined);
		}
	}
	assert.equal(
		checkValue(
			schema,
			symbols.map((symbol, i) => ({ workspace, color: colors[i % colors.length], symbol })),
		),
		undefined,
	);
	assert.ok(checkValue(schema, [{ workspace, color: "red", symbol: "<svg>" }]));
	assert.ok(checkValue(schema, [{ workspace, color: "url(test)", symbol: "🪐" }]));
	assert.equal(tint("url(test)")["--tuning-tint"], undefined);
});
test("Each swatch, line icon and emoji has a unique ID and two labels", () => {
	assert.equal(colors.length, 32);
	assert.equal(symbols.length, 274);
	assert.equal(lineIcons.size, 32);
	const keys = [...colors.slice(1), ...symbols.slice(1)];
	assert.equal(new Set(keys).size, keys.length);
	for (const catalog of paletteMessages.translations)
		assert.deepEqual(Object.keys(catalog.messages).sort(), keys.slice().sort());
	const tints = colors.slice(1).map((c) => tint(c)["--tuning-tint"]);
	assert.equal(new Set(tints).size, tints.length);
	for (const pair of tints) assert.match(pair ?? "", /^light-dark\(#[a-f0-9]{6}, #[a-f0-9]{6}\)$/);
});
test("Icon filters match both languages, emoji and accents within their category", () => {
	assert.equal(categories.length, 11);
	assert.deepEqual(matchingSymbols("essentials", "qui bat"), ["💓"]);
	assert.deepEqual(matchingSymbols("animals", "💓"), []);
	assert.deepEqual(matchingSymbols("all", ""), symbols.slice(1));
	assert.deepEqual(matchingSymbols("animals", "RenArd"), ["🦊"]);
	assert.deepEqual(matchingSymbols("animals", "fox"), ["🦊"]);
	assert.deepEqual(matchingSymbols("nature", "planete"), ["🪐"]);
	assert.deepEqual(matchingSymbols("tinted", "reseau neuronal"), ["line-neurology"]);
	assert.deepEqual(matchingSymbols("all", "🧑‍💻"), ["🧑‍💻"]);
	assert.deepEqual(matchingSymbols("travel", "fox"), []);
});
