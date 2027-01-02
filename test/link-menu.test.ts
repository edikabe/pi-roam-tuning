import assert from "node:assert/strict";
import { test } from "node:test";
import { type Action, actionsEvent, choices, collect, destination, eligible, resolve } from "../src/links/actions.ts";
import { linkMenu, preferHandlers, showActions } from "../src/links/settings.ts";

test("link menu opts in locally and leaves ordinary plugin clicks alone by default", () => {
	assert.deepEqual(
		[linkMenu, preferHandlers, showActions].map((x) => [x.initial, x.stored?.version]),
		[
			[false, 1],
			[true, 1],
			[true, 1],
		],
	);
	const gesture = { defaultPrevented: false, cancelable: true, altKey: false, metaKey: false, shiftKey: false };
	assert.ok(eligible(gesture));
	for (const field of Object.keys(gesture) as (keyof typeof gesture)[])
		assert.equal(eligible({ ...gesture, [field]: !gesture[field] }), false);
});
test("only explicit external HTTP(S) links qualify; preserve the complete URL", () => {
	const root = "http://localhost:3444";
	for (const raw of [
		null,
		"",
		"//example.org",
		"/path",
		"mailto:a@b.c",
		"javascript:void(0)",
		`${root}/chat`,
		"https://user:pass@example.org",
		"http://[",
		"http://localhost:99999",
	])
		assert.equal(destination(raw, root), undefined);
	for (const href of ["http://localhost:5173/products/2?q=%2F&x=3#id", "https://example.org/a?x=1&x=2#hash"])
		assert.equal(destination(href, root), href);
});
test("recollect at activation, reject changed resources, removed providers and ambiguous contributions", () => {
	const link = new EventTarget();
	let count = 0;
	let item: Action = {
		id: "example.open",
		group: "handler",
		label: "Open",
		icon: "bolt",
		token: "1",
		run: () => count++,
	};
	const provider = (e: Event) => {
		if (e instanceof CustomEvent) e.detail.add(item);
	};
	link.addEventListener(actionsEvent, provider);
	const [choice] = choices(link);
	assert.equal("run" in choice, false);
	assert.equal(choice.icon, "bolt");
	item = {
		...item,
		label: "Ouvrir",
		run: () => {
			count += 2;
		},
	};
	resolve(link, choice)?.run();
	assert.equal(count, 2);
	item = { ...item, token: "2" };
	assert.equal(resolve(link, choice), undefined);
	item = { ...item, group: "placement", token: "1" };
	assert.equal(resolve(link, choice), undefined);
	link.addEventListener(actionsEvent, (e) => provider(e), { once: true });
	assert.deepEqual(choices(link), []);
	link.removeEventListener(actionsEvent, provider);
	assert.deepEqual(choices(link), []);
});
test("malformed or late answers are ignored", () => {
	const link = new EventTarget();
	let later = () => {};
	link.addEventListener(actionsEvent, (e) => {
		if (e instanceof CustomEvent) {
			const { add } = e.detail;
			const item = { id: "example.open", group: "handler", label: "Open", run: () => {} };
			for (const invalid of [
				null,
				{},
				{ id: "" },
				{ group: "other" },
				{ label: " " },
				{ token: 12 },
				{ run: false },
			])
				add(invalid === null ? null : Object.keys(invalid).length ? { ...item, ...invalid } : {});
			later = () => add(item);
		}
	});
	const result = collect(link);
	later();
	assert.deepEqual(result, []);
});
