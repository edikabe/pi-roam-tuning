import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT, checkValue } from "@earendil-works/pi-roam/v1";
import { conversationId } from "@earendil-works/pi-roam/v1/harness";
import { ids, ROOT_CONVERSATION } from "@earendil-works/pi-roam/v1/testing";
import { findMarks, readMarks } from "../src/reading/mark-titles.ts";
import { defaultReading, hasBookmarks, readingSchema, withBookmarks } from "../src/reading/options.ts";

const ref = { session: ids.session("one"), conversation: ROOT_CONVERSATION, id: ids.entry(8), kind: "answer" as const };
const text = { type: "text", text: " Le résultat  " };
const thinking = { type: "thinking", thinking: "Never show this" };
const record = {
	id: ref.id,
	conversationId: conversationId(ref.conversation),
	kind: "pi.assistant",
	model: [{ role: "assistant", content: [thinking, text, { type: "text", text: "est là." }] }],
};

test("Message bookmarks require both opt-ins, preserve old defaults and never change other switches", () => {
	const reading = { ...defaultReading, zen: true, mode: "outline" as const };
	assert.equal(hasBookmarks(reading), false);
	assert.equal(hasBookmarks({ ...defaultReading, marks: true }), false);
	const on = withBookmarks(reading, true);
	assert.ok(hasBookmarks(on));
	assert.deepEqual(withBookmarks(on, false), reading);
	assert.equal(checkValue(readingSchema, on), undefined);
	assert.ok(checkValue(readingSchema, { ...on, marks: "yes" }));
});
test("Answer excerpts only include final text belonging to the actual bookmarked entry", async () => {
	async function item(value: unknown, kind: "question" | "answer" = "answer") {
		const result = await readMarks(
			{ entries: async () => ({ items: [value], more: false }) },
			[{ ...ref, kind }],
			new AbortController().signal,
			BACKGROUND_CONTEXT,
		);
		return result?.[0].title;
	}
	assert.equal(await item(record), "Le résultat est là.");
	assert.equal(await item(record, "question"), undefined);
	for (const other of [
		null,
		{ ...record, id: ids.entry(9) },
		{ ...record, conversationId: conversationId(ids.conversation("2")) },
		{ ...record, kind: "pi.tool-result" },
		{ ...record, model: [] },
		{ ...record, model: [{ role: "user", content: [text] }] },
		{ ...record, model: [{ role: "assistant", content: [text, { type: "toolCall" }] }] },
		{ ...record, model: [{ role: "assistant", content: [thinking] }] },
	])
		assert.equal(await item(other), undefined);
});
test("Both kinds use the index’s accent and space normalization; unavailable messages have no searchable title", () => {
	const items = [
		{ kind: "question" as const, id: 1, title: "à Lyon ?" },
		{ kind: "answer" as const, id: 2, title: "Départ à Lyon" },
		{ kind: "answer" as const, id: 3, title: undefined },
	];
	assert.deepEqual(findMarks(items, " A   lYon ", "fr"), items.slice(0, 2));
	assert.deepEqual(findMarks(items, "DEPART", "en"), [items[1]]);
	assert.deepEqual(findMarks(items, "undefined", "fr"), []);
	assert.equal(findMarks(items, "", undefined), items);
});
