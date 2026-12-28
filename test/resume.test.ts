import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { gesture } from "../src/reading/gesture.ts";
import { enabled } from "../src/reading/navigation.ts";
import { defaultReading, hasIndex, withResume } from "../src/reading/options.ts";
import { capacity, offset, type Point, progress, remember, savedPosition } from "../src/reading/positions.ts";
import { measure, restore } from "../src/reading/viewport.ts";
import { slots } from "../src/sync/local.ts";
import { decodeProfile, initial } from "../src/sync/profile.ts";

const thread = { session: ids.session("here"), conversation: ids.conversation("1") };
const point = { id: ids.entry(37), progress: 2500 };
const first = { ...thread, ...point };
const later = { ...first, progress: 6250 };
const elsewhere = [
	{ ...first, session: ids.session("elsewhere") },
	{ ...first, conversation: ids.conversation("2") },
];

test("Resume alone enables the reader; toggling off restores identical v1 defaults and keeps other options", () => {
	const only = withResume(defaultReading, true);
	assert.equal(enabled(only), true);
	assert.equal(hasIndex(only), false);
	assert.deepEqual(withResume(only, false), defaultReading);
	const other = { ...defaultReading, mode: "outline" as const, marks: true, zen: true };
	assert.deepEqual(withResume(withResume(other, true), false), other);
	const { positions, ...legacy } = { ...initial, reading: other };
	const value = decodeProfile({ version: 1, value: legacy });
	assert.deepEqual(value, { ...legacy, positions });
	assert.ok(!Object.hasOwn(legacy, "positions"));
	assert.ok(!Object.hasOwn(value!.reading, "resume"));
	assert.equal(decodeProfile({ version: 1, value: { ...legacy, reading: { ...other, resume: 1 } } }), undefined);
});
test("Both stores accept only bounded private references and normalized progress", () => {
	const storage = slots.positions.stored;
	assert.equal(storage?.version, 1);
	assert.deepEqual(slots.positions.initial, []);
	assert.ok(storage?.schema);
	const read = (positions: unknown) => decodeProfile({ version: 1, value: { ...initial, positions } });
	for (const progress of [0, 3333, 10000]) {
		const list = [{ ...first, progress }];
		assert.equal(checkValue(storage.schema, list), undefined);
		assert.deepEqual(read(list)?.positions, list);
	}
	for (const invalid of [
		null,
		first,
		Array(capacity + 1).fill(first),
		...[
			{ session: 0 },
			{ conversation: "?" },
			{ id: 0 },
			{ id: Number.MAX_SAFE_INTEGER + 1 },
			{ progress: -1 },
			{ progress: 1.5 },
			{ progress: 10001 },
			{ text: "private" },
			{ pixels: 10 },
		].map((extra) => [{ ...first, ...extra }]),
	]) {
		assert.ok(checkValue(storage.schema, invalid));
		assert.equal(read(invalid), undefined);
	}
});
test("Update, forget at the end and deduplicate only in the same conversation", () => {
	const rich = { ...first, text: "never store", time: "12:00" };
	const list = remember(elsewhere, rich, undefined, rich);
	assert.deepEqual(list, [first, ...elsewhere]);
	assert.equal(savedPosition(list, thread), list[0]);
	assert.equal(remember(list, thread, point, first), list);
	assert.deepEqual(remember([...list, first], thread, point, later), [later, ...elsewhere]);
	assert.deepEqual(remember(list, thread, point, null), elsewhere);
	assert.equal(remember(elsewhere, thread, undefined, null), elsewhere);
	assert.deepEqual(list, [first, ...elsewhere]);
});
test("Keep the most recent updates; a stale gesture never undoes a remote move, end or reset", () => {
	const all = Array.from({ length: capacity }, (_, i) => ({ ...first, session: ids.session(`other${i}`) }));
	const next = remember(all, thread, undefined, first);
	assert.deepEqual(next, [first, ...all.slice(0, -1)]);
	assert.equal(remember(next, thread, undefined, later), next);
	assert.equal(remember(next, thread, later, null), next);
	assert.equal(remember(next, thread, { ...point, id: ids.entry(7) }, later), next);
	assert.equal(remember(all, thread, first, later), all);
});
test("A fraction scales with reflow and never points outside the row", () => {
	assert.equal(progress(30, 120), point.progress);
	assert.equal(offset(point, 520), 130);
	assert.equal(progress(-5, 12), 0);
	assert.equal(progress(45, 12), 10000);
	assert.equal(progress(1, 3), 3333);
});
function row(key: string, top: number, height: number) {
	return {
		getBoundingClientRect: () => ({ top, height, bottom: top + height }),
		getAttribute: () => key,
		hasAttribute: (name: string) => name === "data-row-key",
	};
}
function viewport(top = 0, ...attrs: string[]) {
	return {
		scrollTop: top,
		clientHeight: 250,
		scrollHeight: 900,
		hasAttribute: (name: string) => attrs.includes(name),
		getBoundingClientRect: () => ({ top: 100 }),
	} as HTMLElement;
}
test("Measure the first visible committed row; ignore gaps, streaming and rows outside the viewport", () => {
	const list = {
		children: [row("entry:20", 0, 20), row("entry:30", 20, 80), row("entry:37", 100, 400)],
	} as unknown as HTMLElement;
	assert.deepEqual(measure(viewport(), list), { ...point, progress: 0 });
	const gap = {
		children: [row("live:1", 80, 40), row("entry:01", 120, 80), row("entry:37", 200, 70)],
	} as unknown as HTMLElement;
	assert.deepEqual(measure(viewport(), gap), { ...point, progress: 0 });
	const missing = { children: [row("gap", 80, 270), row("entry:37", 350, 40)] } as unknown as HTMLElement;
	assert.equal(measure(viewport(), missing), undefined);
});
test("Normal and reversed scrollers agree at the end; hidden lists and native restores never write", () => {
	const list = { children: [row("entry:37", 0, 400)] } as unknown as HTMLElement;
	for (const [scroll, end] of [
		[viewport(), 650],
		[viewport(0, "data-reversed"), 0],
	] as const) {
		scroll.scrollTop = end - 60;
		assert.deepEqual(measure(scroll, list), point);
		scroll.scrollTop = end - 4;
		assert.equal(measure(scroll, list), null);
		scroll.scrollTop = end + 9;
		assert.equal(measure(scroll, list), null);
	}
	assert.equal(measure(viewport(650, "data-restoring"), list), undefined);
	assert.equal(measure(Object.assign(viewport(), { clientHeight: 0 }), list), undefined);
});
test("Restoration yields to Back, an existing request or a list without Pi's protocol", () => {
	for (const dataset of [
		{},
		{ followsEnd: "", restoring: "end" },
		{ followsEnd: "", restoring: "" },
		{ followsEnd: "", scrollWanted: "entry:2" },
	]) {
		const before = { ...dataset };
		const element = { dataset } as HTMLElement;
		assert.equal(restore(element, element, point), undefined);
		assert.deepEqual(dataset, before);
	}
});
test("Only a gesture followed by movement writes; fling events coalesce and keep the original snapshot", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const writes: unknown[] = [];
	let snapshot = first;
	let sample: Point | null | undefined = later;
	const reader = gesture(
		() => snapshot,
		() => sample,
		(before, next) => writes.push([before, next]),
	);
	reader.moved();
	t.mock.timers.tick(500);
	reader.begin();
	t.mock.timers.tick(500);
	reader.moved();
	reader.flush();
	assert.deepEqual(writes, []);
	reader.begin();
	reader.moved();
	snapshot = later;
	t.mock.timers.tick(200);
	reader.begin();
	reader.moved();
	t.mock.timers.tick(200);
	assert.deepEqual(writes, []);
	t.mock.timers.tick(100);
	assert.deepEqual(writes, [[first, later]]);
	reader.begin();
	reader.moved();
	reader.discard();
	t.mock.timers.tick(300);
	sample = undefined;
	reader.begin();
	reader.moved();
	reader.flush();
	assert.equal(writes.length, 1);
	sample = null;
	reader.begin();
	reader.moved();
	reader.flush();
	t.mock.timers.tick(500);
	assert.deepEqual(writes, [
		[first, later],
		[later, null],
	]);
});

test("A missing row times out; a late row settles at the new size and cancellation yields to explicit navigation", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let notify: () => void = () => {};
	let frame: (() => void) | undefined;
	const browser = {
		MutationObserver: class {
			constructor(changed: () => void) {
				notify = changed;
			}
			observe() {}
			disconnect() {
				notify = () => {};
			}
		},
		requestAnimationFrame(callback: () => void) {
			frame = callback;
			return 1;
		},
		cancelAnimationFrame() {
			frame = undefined;
		},
	};
	for (const [name, value] of Object.entries(browser)) {
		const previous = Object.getOwnPropertyDescriptor(globalThis, name);
		Object.defineProperty(globalThis, name, { value, configurable: true });
		t.after(() => {
			if (previous) Object.defineProperty(globalThis, name, previous);
			else Reflect.deleteProperty(globalThis, name);
		});
	}
	const dataset: DOMStringMap = { followsEnd: "" };
	let target: ReturnType<typeof row> | undefined;
	const deltas: number[] = [];
	const scroll = Object.assign(viewport(), {
		isConnected: true,
		dataset,
		scrollBy: ({ top }: { top: number }) => deltas.push(top),
	});
	const list = {
		querySelector: (selector: string) => {
			assert.match(selector, /^:scope > .*entry:37/);
			return target;
		},
	} as unknown as HTMLElement;
	restore(scroll, list, point);
	assert.equal(dataset.scrollWanted, "entry:37");
	frame?.();
	t.mock.timers.tick(4100);
	assert.deepEqual({ ...dataset }, { followsEnd: "" });
	assert.deepEqual(deltas, []);
	const cancel = restore(scroll, list, point);
	frame?.();
	target = row("entry:37", 210, 800);
	notify();
	frame?.();
	target = row("entry:37", -100, 840);
	frame?.();
	target = row("entry:37", -110, 840);
	frame?.();
	assert.deepEqual(deltas, [310, 10]);
	assert.deepEqual({ ...dataset }, { followsEnd: "" });
	cancel?.();
	const interrupt = restore(scroll, list, point);
	interrupt?.();
	assert.equal(frame, undefined);
	assert.deepEqual({ ...dataset }, { followsEnd: "" });
	restore(scroll, list, point);
	dataset.restoring = "";
	dataset.scrollWanted = "entry:64";
	notify();
	const tick = () => frame?.();
	tick();
	assert.deepEqual({ ...dataset }, { followsEnd: "", restoring: "", scrollWanted: "entry:64" });
	assert.deepEqual(deltas, [310, 10]);
});
