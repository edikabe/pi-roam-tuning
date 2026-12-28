import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { mergeChanges } from "../src/assistant/transaction.ts";
import { type Bookmark, changeBookmark, forConversation } from "../src/reading/bookmarks.ts";
import { slots } from "../src/sync/local.ts";
import { decodeProfile, initial, type Settings } from "../src/sync/profile.ts";
import { ProfileStore } from "../src/sync/store.ts";

const session = ids.session("chat");
const conversation = ids.conversation("1");
const question: Bookmark = { session, conversation, id: ids.entry(2), kind: "question" };
const answer: Bookmark = { session, conversation, id: ids.entry(12), kind: "answer" };
const elsewhere = [
	{ ...question, session: ids.session("other") },
	{ ...question, conversation: ids.conversation("2") },
];

test("Only the reference is saved; adding and removing are idempotent and scoped to one entry", () => {
	const original = [answer, ...elsewhere];
	const rich = { ...question, title: "Privé", text: "Private" };
	const added = changeBookmark(original, rich, true);
	assert.deepEqual(added, [...original, question]);
	assert.equal(changeBookmark(added, question, true), added);
	assert.equal(changeBookmark(original, question, false), original);
	assert.deepEqual(changeBookmark(added, question, false), original);
	assert.deepEqual(added, [answer, ...elsewhere, question]);
	assert.deepEqual(original, [answer, ...elsewhere]);
});

test("Conversation views sort by numeric entry ID without mutating storage or counting duplicates twice", () => {
	const duplicate = { ...question, kind: "answer" as const };
	const list = [answer, ...elsewhere, question, duplicate, answer];
	const before = structuredClone(list);
	assert.deepEqual(forConversation(list, session, conversation), [question, answer]);
	assert.deepEqual(forConversation(list, session, "2"), [elsewhere[1]]);
	assert.deepEqual(forConversation(list, "other", conversation), [elsewhere[0]]);
	assert.deepEqual(forConversation(list, session, "3"), []);
	assert.deepEqual(changeBookmark([question, duplicate], question, true), [question]);
	assert.deepEqual(changeBookmark(list, question, false), [answer, ...elsewhere, answer]);
	assert.deepEqual(list, before);
});

test("The local and synced v1 schemas accept references, not excerpts, invalid IDs or other kinds", () => {
	const stored = slots.bookmarks.stored;
	assert.ok(stored?.schema);
	assert.equal(stored.version, 1);
	assert.deepEqual(slots.bookmarks.initial, []);
	const read = (bookmarks: unknown) => decodeProfile({ version: 1, value: { ...initial, bookmarks } });
	const valid = [question, answer];
	assert.equal(checkValue(stored.schema, valid), undefined);
	assert.deepEqual(read(valid), { ...initial, bookmarks: valid });
	for (const bookmarks of [
		null,
		question,
		[{}],
		[{ ...question, session: 1 }],
		[{ ...question, conversation: "other" }],
		[{ ...question, kind: "tool" }],
		[{ ...question, title: "Privé" }],
		[{ ...answer, text: "Private" }],
		...[0, -1, 1.5, "2", Number.MAX_SAFE_INTEGER + 1].map((id) => [{ ...question, id }]),
	]) {
		assert.ok(checkValue(stored.schema, bookmarks));
		assert.equal(read(bookmarks), undefined);
	}
});

test("Earlier v1 profiles stay unchanged until an explicit edit; Reading changes and Assistant undo preserve bookmarks", async () => {
	const { bookmarks, ...previous } = initial;
	const decoded = decodeProfile({ version: 1, value: previous });
	assert.ok(decoded);
	assert.deepEqual(decoded.bookmarks, []);
	assert.equal(Object.hasOwn(previous, "bookmarks"), false);
	const store = new ProfileStore();
	const sent: (Settings | null)[] = [];
	store.receive(decoded, async (value) => {
		sent.push(value);
		return true;
	});
	store.edit("bookmarks", bookmarks);
	assert.deepEqual(sent, []);
	const marked = { ...initial, bookmarks: [question, answer] };
	store.edit("bookmarks", marked.bookmarks);
	await Promise.resolve();
	const reading = { ...initial.reading, zen: true };
	store.edit("reading", reading);
	await Promise.resolve();
	assert.deepEqual(sent, [marked, { ...marked, reading }]);
	assert.deepEqual(mergeChanges(marked, initial, { ...initial, width: "wide" }), { ...marked, width: "wide" });
});
