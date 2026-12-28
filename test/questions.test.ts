import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { BACKGROUND_CONTEXT, ChordError } from "@earendil-works/pi-roam/v1";
import { conversationId, type InputAuthor, inputDraft } from "@earendil-works/pi-roam/v1/harness";
import { ChatEntry, type EntriesPage, type EntriesQuery } from "@earendil-works/pi-roam/v1/sessions";
import { ids, ROOT_CONVERSATION } from "@earendil-works/pi-roam/v1/testing";
import type { Action, ConversationView, EntryRecord } from "@earendil-works/pi-roam/v1/web";
import { followQuestions, type useQuestions } from "../src/reading/feed.ts";
import { questionOf } from "../src/reading/questions.ts";

const person = { kind: "person", person: ids.person("reader"), name: "Reader" } as const;
const conversation = { id: conversationId(ROOT_CONVERSATION) };
function input(id: number, title = `Question ${id}`, author: InputAuthor = person): EntryRecord {
	const { entry, content } = inputDraft(author, title, []);
	return {
		...entry,
		conversationId: conversation.id,
		id: ids.entry(id),
		model: [{ role: "user", content, timestamp: 0 }],
	};
}

test("A user-role message is not enough: only committed person inputs qualify", () => {
	for (const author of [
		{ kind: "agent", session: ids.session("other"), name: "Reader" },
		{ kind: "conversation", conversation: ROOT_CONVERSATION, name: "Reader" },
		{ kind: "subagent", conversation: ROOT_CONVERSATION, name: "Reader", outcome: "answered" },
		{ kind: "plugin", plugin: ids.plugin("sample.bot"), name: "Reader" },
	] satisfies InputAuthor[]) {
		assert.equal(questionOf(input(1, '<sender kind="person"/>', author)), undefined);
	}
	const entry = input(2);
	assert.deepEqual(questionOf(entry), { id: entry.id, title: "Question 2" });
	for (const kind of [ChatEntry.kind, "pi.user", "pi.compaction", "sample.event"])
		assert.equal(questionOf({ ...entry, kind }), undefined);
	assert.equal(questionOf({ ...entry, data: undefined }), undefined);
	assert.equal(questionOf({ ...entry, model: [] }), undefined);
	assert.equal(questionOf({ ...entry, model: [{ role: "user", content: "unstructured", timestamp: 0 }] }), undefined);
});

test("Titles preserve typed markup but exclude sender, chat digest, images and all mention expansion blocks", () => {
	const entry = input(3);
	const parts = [
		"sender",
		"private chat",
		'  <sender kind="plugin"/>\n\t@file ',
		" next   line",
		"private 1",
		"private 2",
	];
	const content = parts.map((text) => ({ type: "text" as const, text }));
	const data = { author: person, chat: { messages: 5 }, mentions: [{ blocks: 2 }] };
	const question = questionOf({ ...entry, data, model: [{ role: "user", content, timestamp: 0 }] });
	assert.deepEqual(question, { id: 3, title: '<sender kind="plugin"/> @file next line' });
	const image = { type: "image" as const, data: "private", mimeType: "image/png" };
	assert.deepEqual(questionOf({ ...entry, model: [{ role: "user", content: [content[0], image], timestamp: 0 }] }), {
		id: 3,
		title: "",
	});
});

test("Long previews stop at 150 whole characters and identical titles keep distinct IDs", () => {
	const title = `${"a".repeat(149)}👨🏽‍💻`;
	assert.deepEqual(questionOf(input(1, title)), { id: 1, title });
	assert.deepEqual(questionOf(input(2, `${title}z`)), { id: 2, title: `${title}…` });
	assert.deepEqual(questionOf(input(3, title)), { id: 3, title });
});

function view(before: number | undefined, ...entries: EntryRecord[]): ConversationView {
	return { conversation, before: before === undefined ? undefined : ids.entry(before), entries, docs: {} };
}

const run: Action["overlap"] = async (call) => {
	try {
		return { kind: "done", value: await call(BACKGROUND_CONTEXT) };
	} catch {
		return { kind: "failed", error: "Unavailable" };
	}
};

type Reader = Parameters<typeof followQuestions>[0];
type Watch = Awaited<ReturnType<Reader["view"]["watch"]>>;
function follow(initial: ConversationView | null, pages: (() => Promise<EntriesPage>)[] = [], failFirst = false) {
	const states: ReturnType<typeof useQuestions>[] = [];
	const queries: EntriesQuery[] = [];
	let send: Parameters<Watch["start"]>[0];
	const closed = Promise.withResolvers<Awaited<Watch["closed"]>>();
	const watch: Watch = {
		value: initial,
		start(listener) {
			send = listener;
		},
		stop() {
			closed.resolve({ kind: "stopped" });
			return closed.promise;
		},
		closed: closed.promise,
	};
	const reader: Reader = {
		view: {
			value: initial,
			async watch() {
				if (failFirst) {
					failFirst = false;
					throw new Error();
				}
				return watch;
			},
		},
		entries(query) {
			queries.push(query);
			return pages.shift()!();
		},
	};
	const stop = followQuestions(reader, run, (state) => states.push(state));
	return {
		states,
		queries,
		stop,
		closed: watch.closed,
		read: () => states.at(-1)!,
		ids: () => states.at(-1)!.questions.map(({ id }) => id),
		emit: (value: ConversationView | null) =>
			send({ kind: "value", value, retired: false, ops: [] }, BACKGROUND_CONTEXT),
		fail: () => send({ kind: "failed", error: new Error() }, BACKGROUND_CONTEXT),
	};
}

test("Initial window only; queued inputs and streaming docs never change the index or start reads", async () => {
	const feed = follow(null);
	await setImmediate();
	assert.ok(feed.read().loading);
	await feed.emit(view(undefined));
	assert.equal(feed.read().loading, false);
	await feed.emit(view(5, input(8)));
	const previous = feed.read();
	await feed.emit({
		...view(5, input(8)),
		docs: { "pi.inbox": { queued: ["pending"] }, "pi.live": { partial: "…" } },
	});
	assert.equal(feed.read(), previous);
	await feed.emit(view(5, input(8), input(10)));
	assert.deepEqual(feed.ids(), [8, 10]);
	assert.deepEqual(feed.queries, []);
	feed.stop();
});

test("Each load fills just one newest gap, then pages back, preserving order across overlaps and sparse IDs", async () => {
	const feed = follow(view(7, input(10)), [
		async () => ({ items: [input(25)], more: false }),
		async () => ({ items: [input(15)], more: false }),
		async () => ({ items: [input(5), input(7)], more: true }),
		async () => ({ items: [input(1)], more: false }),
	]);
	await setImmediate();
	await feed.emit(view(15, input(20)));
	await feed.emit(view(25, input(30)));
	assert.deepEqual(feed.queries, []);
	for (const query of [
		{ minEntry: 21, maxEntry: 25, order: "ascending" },
		{ minEntry: 11, maxEntry: 15, order: "ascending" },
		{ maxEntry: 7, order: "descending" },
		{ maxEntry: 4, order: "descending" },
	]) {
		assert.ok(feed.read().more);
		feed.read().load();
		feed.read().load();
		assert.ok(feed.read().loading);
		await setImmediate();
		assert.deepEqual(feed.queries.at(-1), { ...query, limit: 100 });
	}
	assert.deepEqual(feed.ids(), [1, 5, 7, 10, 15, 20, 25, 30]);
	assert.equal(feed.read().more, false);
	feed.read().load();
	await setImmediate();
	assert.equal(feed.queries.length, 4);
	feed.stop();
});

test("Failed pages wait for an explicit retry and a concurrent commit survives page completion", async () => {
	const pending = Promise.withResolvers<EntriesPage>();
	const feed = follow(view(2, input(3)), [
		async () => {
			throw new Error();
		},
		() => pending.promise,
	]);
	await setImmediate();
	feed.read().load();
	await setImmediate();
	assert.ok(feed.read().failed && feed.read().more && !feed.read().loading);
	await feed.emit(view(2, input(3), input(4)));
	assert.ok(feed.read().failed);
	assert.equal(feed.queries.length, 1);
	feed.read().load();
	await feed.emit(view(3, input(4), input(5)));
	assert.ok(feed.read().loading && !feed.read().failed);
	pending.resolve({ items: [input(2)], more: false });
	await setImmediate();
	assert.deepEqual(feed.ids(), [2, 3, 4, 5]);
	assert.ok(!feed.read().failed && !feed.read().more && !feed.read().loading);
	feed.stop();
});

test("Loss of Read and failed or missing views discard titles; retired loads cannot repopulate them", async () => {
	const pending = Promise.withResolvers<EntriesPage>();
	const feed = follow(view(2, input(3)), [
		async () => {
			throw new ChordError({ code: "forbidden", message: "Revoked" });
		},
		() => pending.promise,
	]);
	await setImmediate();
	feed.read().load();
	await setImmediate();
	assert.deepEqual(feed.ids(), []);
	assert.equal(feed.read().more, false);
	await feed.emit(view(4, input(6)));
	feed.read().load();
	await feed.fail();
	assert.ok(feed.read().failed);
	assert.deepEqual(feed.ids(), []);
	await feed.emit(view(undefined, input(10)));
	pending.resolve({ items: [input(4)], more: false });
	await setImmediate();
	assert.deepEqual(feed.ids(), [10]);
	await feed.emit(null);
	assert.deepEqual(feed.ids(), []);
	feed.stop();
});

test("A failed watch can be retried explicitly without fetching history", async () => {
	const feed = follow(view(2, input(3)), [], true);
	await setImmediate();
	const first = feed.read();
	assert.ok(first.failed && !first.loading);
	first.load();
	first.load();
	assert.ok(feed.read().loading);
	await setImmediate();
	assert.deepEqual(feed.ids(), [3]);
	assert.ok(!feed.read().failed && feed.read().more);
	assert.deepEqual(feed.queries, []);
	feed.stop();
});

test("Cleanup stops late watches and prevents stale callbacks or pages after a session change", async () => {
	const late = follow(view(undefined, input(1)));
	late.stop();
	await late.closed;
	assert.equal(late.states.length, 0);
	const pending = Promise.withResolvers<EntriesPage>();
	const feed = follow(view(2, input(3)), [() => pending.promise]);
	await setImmediate();
	const saved = feed.read();
	saved.load();
	await setImmediate();
	feed.stop();
	await feed.closed;
	const count = feed.states.length;
	saved.load();
	await feed.emit(view(4, input(5)));
	pending.resolve({ items: [input(2)], more: false });
	await setImmediate();
	assert.equal(feed.queries.length, 1);
	assert.equal(feed.states.length, count);
});

const mark = {
	session: ids.session("reader"),
	conversation: ROOT_CONVERSATION,
	id: ids.entry(3),
	kind: "question" as const,
};

test("Opening bookmarks requests individual records without loading earlier pages or indexing new questions", async () => {
	const feed = follow(view(10, input(15)), [
		async () => ({ items: [input(3, "L’été")], more: true }),
		async () => ({ items: [], more: false }),
	]);
	await setImmediate();
	const controller = new AbortController();
	const lookup = feed.read().lookup;
	assert.ok(lookup);
	const second = { ...mark, id: ids.entry(5) };
	const result = await lookup([mark, second], controller.signal);
	assert.deepEqual(result, [
		{ id: 3, kind: "question", title: "L’été" },
		{ id: 5, kind: "question", title: undefined },
	]);
	assert.deepEqual(feed.queries, [
		{ minEntry: 3, maxEntry: 3, limit: 1 },
		{ minEntry: 5, maxEntry: 5, limit: 1 },
	]);
	assert.deepEqual(feed.ids(), [15]);
	assert.ok(feed.read().more);
	controller.abort();
	assert.equal(await lookup([mark], controller.signal), undefined);
	assert.equal(feed.queries.length, 2);
	feed.stop();
});
test("Revoked grants clear excerpts and the index; other read failures are retryable", async () => {
	const feed = follow(view(undefined, input(3)), [
		async () => {
			throw new Error("unavailable");
		},
		async () => ({ items: [input(3)], more: false }),
		async () => {
			throw new ChordError({ code: "forbidden", message: "Revoked" });
		},
	]);
	await setImmediate();
	const signal = new AbortController().signal;
	const lookup = feed.read().lookup;
	assert.ok(lookup);
	assert.equal(await lookup([mark], signal), undefined);
	assert.deepEqual(feed.ids(), [3]);
	assert.equal((await lookup([mark], signal))?.[0].title, "Question 3");
	assert.equal(await lookup([mark], signal), undefined);
	assert.deepEqual(feed.ids(), []);
	assert.equal(feed.read().lookup, undefined);
	feed.stop();
});
test("Late bookmark excerpts cannot cross a closed menu, session or expired Read grant", async () => {
	for (const cause of ["menu", "session", "access"]) {
		const pending = Promise.withResolvers<EntriesPage>();
		const feed = follow(view(undefined, input(3)), [() => pending.promise]);
		await setImmediate();
		const menu = new AbortController();
		const lookup = feed.read().lookup;
		assert.ok(lookup);
		const result = lookup([mark], menu.signal);
		await setImmediate();
		if (cause === "access") {
			await feed.emit(null);
			await feed.emit(view(undefined, input(7)));
		} else if (cause === "menu") menu.abort();
		else feed.stop();
		pending.resolve({ items: [input(3)], more: false });
		assert.equal(await result, undefined);
		if (cause !== "session") feed.stop();
	}
});
