import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { componentOf } from "@earendil-works/pi-roam/v1/web";
import { RailView } from "@earendil-works/pi-roam/v1/web/coding";
import { Transcript } from "@earendil-works/pi-roam/v1/web/transcript";
import { atViewport, enabled, locate, matches, position } from "../src/reading/navigation.ts";
import { defaultReading, hasIndex, toggleIndex } from "../src/reading/options.ts";
import { type ViewEntry, viewSlots } from "../src/views.ts";

const questions = [
	{ id: ids.entry(3), title: "Le diamètre ?" },
	{ id: ids.entry(7), title: "La  couleur ?" },
	{ id: ids.entry(13), title: "Le diamètre ?" },
];

test("Native stays unwrapped until a reading option is requested", () => {
	assert.equal(enabled(defaultReading), false);
	for (const mode of ["flow", "outline", "focus"] as const) assert.ok(enabled({ ...defaultReading, mode }));
	for (const settings of [
		{ breadcrumbs: true },
		{ zen: true },
		{ times: "hover" as const },
		{ times: "always" as const },
	])
		assert.ok(enabled({ ...defaultReading, ...settings }));
});
test("Independent transcript and sidebar replacements share one registration without overwriting each other", () => {
	let current: readonly ViewEntry[] = [];
	const { rail, transcript } = viewSlots({
		set(entries) {
			current = entries;
		},
	});
	const grouped = componentOf(RailView, () => null, { replaces: true });
	const reader = componentOf(Transcript, () => null, { replaces: true });
	rail.set([grouped]);
	transcript.set([reader]);
	assert.deepEqual(current, [grouped, reader]);
	rail.set([]);
	assert.deepEqual(current, [reader]);
	rail.set([grouped]);
	transcript.set([]);
	assert.deepEqual(current, [grouped]);
	rail.set([]);
	assert.deepEqual(current, []);
});
test("Question search retains original positions, accepts accents and whitespace, treats queries as literal text", () => {
	const filter = (query: string) => matches(questions, query, "fr-CA").map((item) => item.index);
	assert.deepEqual(filter(" DiAMETRE "), [0, 2]);
	assert.deepEqual(filter("la\ncouleur"), [1]);
	assert.deepEqual(filter(".*"), []);
	assert.deepEqual(filter(" "), [0, 1, 2]);
	assert.deepEqual(matches([], "", undefined), []);
});
test("A selected question survives prepend, duplicates and later replies; latest is the fallback", () => {
	assert.equal(position([], undefined), -1);
	assert.equal(position(questions, undefined), 2);
	assert.equal(position(questions, 200), 2);
	assert.equal(position(questions.slice(1), 7), 0);
	assert.equal(position(questions, 7), 1);
	assert.equal(locate(questions, 6), 3);
	assert.equal(locate(questions, 7), 7);
	assert.equal(locate(questions, 2), undefined);
});
test("Scroll selection follows a long reply and the last screen, only measuring logarithmically many prompts", () => {
	const coords = Array.from({ length: 4096 }, (_, i) => (i - 103) * 80);
	let calls = 0;
	const top = (row: number) => {
		calls++;
		return row;
	};
	assert.equal(atViewport(coords, 400, false, top), 80);
	assert.ok(calls <= 12);
	assert.equal(atViewport(coords, 260, false, top), 0);
	assert.equal(atViewport(coords, 260, true, top), coords.at(-1));
	assert.equal(atViewport([], 260, true, top), undefined);
	assert.equal(atViewport(coords, 0, true, top), undefined);
});
test("One title index for all three pre-release choices without rewriting profiles on a round trip", () => {
	assert.equal(hasIndex(defaultReading), false);
	assert.equal(toggleIndex(defaultReading, true), "outline");
	for (const mode of ["flow", "outline", "focus"] as const) {
		const original = { ...defaultReading, mode };
		assert.ok(hasIndex(original));
		assert.equal(toggleIndex(original, false), "native");
		assert.equal(toggleIndex(original, true), mode);
	}
});
test("The single destination ring applies only to highlighted own bubbles, not keyboard focus", () => {
	const look = readFileSync(new URL("../src/appearance/page.module.css", import.meta.url), "utf8");
	assert.match(
		look,
		/\[data-distinguish\][^{]*\[data-reveal-entry\][^{]*\[data-transcript-user="own"\][^{]*:not\(:focus-visible\)\s*\{\s*outline: none;/,
	);
});
