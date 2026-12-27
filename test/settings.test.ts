import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { type FolderStyle, folders, shortcuts, sidebar, updateFolder, width } from "../src/settings.ts";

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
