import assert from "node:assert/strict";
import { test } from "node:test";
import { type Entry, groups, matches, quickMatches } from "../src/finder/catalog.ts";
import { updateFolds } from "../src/finder/folds.ts";
import { moveResult } from "../src/finder/keyboard.ts";
import { remembered } from "../src/finder/location.ts";

const entries: Entry[] = [
	{ tab: "sidebar", goal: "unreadGoal", label: "Non-lus Pulse", target: "pulse", terms: "Pastille badge" },
	{ tab: "sidebar", goal: "sortGoal", label: "Icônes de dossiers", target: "icon" },
	{ tab: "conversations", goal: "sortGoal", label: "Sommaire", target: "index" },
];
test("finder matches all tokens regardless of accents, order, case and separators", () => {
	assert.ok(matches("  iCONES    LATERALE ", ["Icônes", "Barre latérale"]));
	assert.ok(matches("non lus", ["NON-LUS"]));
	assert.ok(matches(" ", []));
	assert.ok(!matches("???", ["test"]));
	assert.ok(!matches("color size", ["size"]));
});
test("both views regroup the same visible settings and keep the original targets", () => {
	for (const goal of [true, false]) {
		const all = groups(entries, goal, "", (x) => x);
		assert.equal(all.length, 2);
		assert.deepEqual(
			all
				.flatMap((x) => x.items)
				.map((x) => x.target)
				.sort(),
			["icon", "index", "pulse"],
		);
		assert.deepEqual(
			groups(entries, goal, "pastille sidebar", (x) => x),
			[{ key: goal ? "unreadGoal" : "sidebar", items: [entries[0]] }],
		);
		assert.deepEqual(
			groups(entries.slice(1), goal, "pulse", (x) => x),
			[],
		);
		assert.deepEqual(
			groups([], goal, "", (x) => x),
			[],
		);
	}
});

test("no default panel; ignore inaccessible, stale or unknown remembered routes", () => {
	assert.equal(remembered(["appearance"], "home"), undefined);
	assert.equal(remembered(["appearance"], "sidebar"), undefined);
	assert.equal(remembered(["appearance"], "bad"), undefined);
	assert.equal(remembered(["appearance", "sidebar"], "sidebar"), "sidebar");
});

test("fold choices are independent, stable and bulk changes stay inside a section", () => {
	assert.deepEqual(updateFolds([], ["activity"], true), ["activity"]);
	assert.deepEqual(updateFolds(["colors", "activity"], ["organization", "activity"], true), [
		"activity",
		"organization",
		"colors",
	]);
	assert.deepEqual(updateFolds(["colors", "activity", "apps"], ["activity", "apps"], false), ["colors"]);
	assert.deepEqual(updateFolds(["apps", "apps"], [], true), ["apps"]);
});

test("quick search prioritizes the current section without mutating the catalog or dropping other matches", () => {
	const title = () => "réglages";
	const results = quickMatches(entries, "conversations", "reglages", title);
	assert.deepEqual(
		results.map((x) => x.target),
		["index", "pulse", "icon"],
	);
	assert.equal(entries[0].target, "pulse");
	assert.deepEqual(quickMatches(entries, "conversations", "pastille", title), [entries[0]]);
	assert.deepEqual(quickMatches(entries, "sidebar", "  ", title), []);
	assert.deepEqual(quickMatches(entries, "sidebar", "xyz", title), []);
});

test("keyboard search wraps in both directions and handles empty, single and narrowed lists", () => {
	for (const direction of ["ArrowUp", "ArrowDown"] as const) {
		assert.equal(moveResult(-1, 0, direction), -1);
		assert.equal(moveResult(0, 1, direction), 0);
	}
	assert.equal(moveResult(-1, 3, "ArrowDown"), 0);
	assert.equal(moveResult(-1, 3, "ArrowUp"), 2);
	assert.equal(moveResult(0, 3, "ArrowUp"), 2);
	assert.equal(moveResult(2, 3, "ArrowDown"), 0);
	assert.equal(moveResult(1, 3, "ArrowDown"), 2);
	assert.equal(moveResult(1, 3, "ArrowUp"), 0);
	assert.equal(moveResult(5, 2, "ArrowUp"), 1);
});
