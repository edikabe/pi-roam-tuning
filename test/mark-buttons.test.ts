import assert from "node:assert/strict";
import { test } from "node:test";
import { markTargets } from "../src/reading/mark-targets.ts";

// Model only the direct element boundaries Pi exposes, with no browser or message text.
function node(tagName: string, attrs: Record<string, string> = {}, ...children: Element[]): Element {
	return {
		tagName,
		getAttribute: (name: string) => attrs[name] ?? null,
		hasAttribute: (name: string) => Object.hasOwn(attrs, name),
		firstElementChild: children[0] ?? null,
		lastElementChild: children.at(-1) ?? null,
		childElementCount: children.length,
	} as Element;
}
function row(anchor: string, ...content: Element[]) {
	return node("DIV", { "data-row-key": "a:123", "data-scroll-anchor": anchor }, ...content);
}
function user(sender: string, attrs: Record<string, string> = {}, ...extra: Element[]) {
	return node("ARTICLE", { "data-transcript-user": sender, ...attrs }, node("DIV"), ...extra);
}
function answer(state: string, ...extra: Element[]) {
	return node("ARTICLE", { "data-transcript-answer": state }, node("DIV"), ...extra);
}

test("Only positive, canonical safe entry anchors on native rows identify buttons", () => {
	const own = user("own");
	for (const anchor of [
		"",
		"e:1",
		"a:123",
		"run:1",
		"entry:",
		"entry:0",
		"entry:01",
		"entry:1 ",
		"entry:1e2",
		"entry:-1",
		"entry:1.5",
		"entry:9007199254740992",
	]) {
		assert.deepEqual(markTargets([row(anchor, own)]), [], anchor);
	}
	const last = Number.MAX_SAFE_INTEGER;
	assert.deepEqual(markTargets([row(`entry:${last}`, own)]), [{ id: last, kind: "question", host: own }]);
	assert.deepEqual(
		markTargets([node("DIV", { "data-scroll-anchor": "entry:1" }, own), row("entry:2", node("DIV", {}, own))]),
		[],
	);
});

test("Sent prompts have a spare actions column; a rescan or overlapping page cannot add another button", () => {
	const own = user("own", {}, node("BUTTON", { "data-tuning-mark": "question" }));
	const other = user("person", { "data-time": "" });
	const rows = [row("entry:8", own), row("entry:8", user("own")), row("entry:9", other)];
	assert.deepEqual(markTargets(rows), [
		{ id: 8, kind: "question", host: own },
		{ id: 9, kind: "question", host: other },
	]);
});

test("Skip agents, unknown senders, pending sends, chat footers and nested plugin messages", () => {
	for (const message of [
		user("agent"),
		user("subagent"),
		user("plugin"),
		user("person"),
		user("own", { "data-pending": "" }),
		user("person", { "data-time": "" }, node("DIV")),
		user("own", {}, node("DIV")),
		node("DIV", { "data-transcript-entry": "example" }, user("own")),
	])
		assert.deepEqual(markTargets([row("entry:1", message)]), []);
});

test("Only a final answer with a committed anchor and revealed action group gets a button beside Copy/Quote", () => {
	const actions = node("DIV", {}, node("BUTTON"));
	const foot = node("DIV", { "data-transcript-answer-foot": "" }, actions, node("TIME"));
	const alias = node("SPAN", { "data-scroll-anchor": "a:123" });
	const final = answer("final", foot);
	assert.deepEqual(
		markTargets([
			row("a:123", final),
			row("entry:3", answer("note", foot)),
			row("entry:4", answer("final")),
			row("entry:5", answer("final", node("DIV", {}, actions))),
		]),
		[],
	);
	assert.deepEqual(markTargets([row("entry:6", alias, final)]), [{ id: 6, kind: "answer", host: actions }]);
});
