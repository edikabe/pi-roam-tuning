import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { mergeChanges } from "../src/assistant/transaction.ts";
import { slots } from "../src/sync/local.ts";
import { decodeProfile, initial, profile, type Settings, same } from "../src/sync/profile.ts";
import { ProfileStore } from "../src/sync/store.ts";

const custom: Settings = {
	...initial,
	appearance: { ...initial.appearance, theme: "midnight" },
	folders: [{ workspace: ids.workspace("home"), color: "mint", symbol: "🛠️" }],
	width: "wide",
	sidebar: false,
	showCommands: false,
	showColors: false,
	showDock: false,
	shortcuts: [{ type: "thing", id: ids.thing("visible") }],
};
const copy = (value: Settings) => structuredClone(value);

test("Sync profile v1 is opt-in, matches every legacy slot and excludes previews, decisions and permissions", () => {
	assert.equal(profile.name, "edikabe.tuning.profile");
	assert.equal(profile.version, 1);
	assert.equal(profile.default, null);
	assert.deepEqual(Object.keys(slots).sort(), Object.keys(initial).sort());
	for (const [key, slot] of Object.entries(slots)) {
		assert.equal(slot.stored?.version, 1);
		assert.deepEqual(slot.initial, Reflect.get(initial, key));
		assert.ok(slot.stored?.schema);
		assert.equal(checkValue(slot.stored.schema, Reflect.get(custom, key)), undefined);
	}
	for (const value of [null, initial, custom, { ...custom, shortcuts: [] }])
		assert.deepEqual(decodeProfile({ version: 1, value }), value);
	for (const value of [
		{ ...initial, policy: { links: true } },
		{ ...custom, preview: true },
		{ ...custom, accepted: true },
		{ ...custom, shortcuts: Array(9).fill(custom.shortcuts?.[0]) },
		{ ...custom, appearance: { ...custom.appearance, theme: "url(x)" } },
		{ ...custom, folders: [{ workspace: "bad", color: "mint", symbol: "x" }] },
		{},
		true,
		undefined,
	])
		assert.equal(decodeProfile({ version: 1, value }), undefined);
});
test("Unknown or incompatible data is not an invitation to upload local settings", () => {
	assert.equal(decodeProfile(), undefined);
	for (const version of [0, 2])
		for (const value of [null, custom]) assert.equal(decodeProfile({ version, value }), undefined);
	assert.equal(same({ a: [], b: 1 }, { b: 1, a: [] }), true);
	assert.equal(same([1, 2], [2, 1]), false);
	assert.equal(same({ a: 1 }, { b: 1 }), false);
	assert.equal(same([], {}), false);
	assert.equal(same(null, []), false);
});
function recorder() {
	const store = new ProfileStore();
	const sent: (Settings | null)[] = [];
	const calls: ((ok: boolean) => void)[] = [];
	const send = (next: Settings | null) => {
		sent.push(next);
		return new Promise<boolean>((resolve) => calls.push(resolve));
	};
	return { store, sent, calls, send };
}

test("No automatic write, default upload, duplicate confirmation or stale initial import", async () => {
	const { store, sent, calls, send } = recorder();
	assert.equal(store.read().status, "loading");
	assert.equal(await store.replace(null, custom), false);
	store.receive(null, send);
	assert.equal(await store.replace(null, copy(initial)), false);
	assert.equal(await store.replace(null, null), false);
	store.edit("width", "wide");
	assert.deepEqual(sent, []);
	const start = store.replace(null, custom);
	assert.equal(store.read().saving, true);
	assert.equal(store.read().profile, null);
	assert.equal(await store.replace(null, custom), false);
	calls[0](true);
	assert.equal(await start, true);
	store.receive(copy(custom), send);
	assert.deepEqual(sent, [custom]);
	assert.equal(await store.replace(null, initial), false);
	store.receive(initial, send);
	assert.equal(await store.replace(custom, null), false);
	assert.deepEqual(sent, [custom]);
});

test("Rapid page edits compose and publish in order without dropping unrelated fields or echoing Pi", async () => {
	const { store, sent, calls, send } = recorder();
	store.receive(custom, send);
	let changes = 0;
	const end = store.subscribe(() => changes++);
	store.edit("width", "wide");
	assert.equal(changes, 0);
	store.edit("width", "full");
	store.edit("shortcuts", []);
	store.edit("width", "compact");
	store.edit("showDock", null);
	const first: Settings = { ...custom, width: "full" };
	const last: Settings = { ...custom, width: "compact", shortcuts: [], showDock: null };
	assert.deepEqual(sent, [first]);
	assert.deepEqual(store.read().profile, last);
	store.receive(first, send);
	calls[0](true);
	await Promise.resolve();
	assert.deepEqual(sent, [first, last]);
	store.receive(copy(last), send);
	calls[1](true);
	await Promise.resolve();
	assert.deepEqual(store.read(), { profile: last, saving: false, status: "ready", failed: false });
	assert.ok(changes > 0);
	end();
	const count = changes;
	store.receive(null, send);
	assert.equal(changes, count);
	assert.equal(store.read().profile, null);
	assert.equal(sent.length, 2);
});

test("A refused write reverts queued edits and a new explicit action can retry", async () => {
	const { store, sent, calls, send } = recorder();
	store.receive(custom, send);
	store.edit("width", "compact");
	store.edit("showDock", true);
	calls[0](false);
	await Promise.resolve();
	assert.equal(sent.length, 1);
	assert.deepEqual(store.read(), { profile: custom, saving: false, status: "ready", failed: true });
	store.receive(copy(custom), async () => {
		throw new Error("network");
	});
	assert.equal(await store.replace(custom, null), false);
	assert.deepEqual(store.read().profile, custom);
	store.receive(custom, send);
	const retry = store.replace(copy(custom), initial);
	store.edit("width", "compact");
	assert.equal(store.read().profile, custom);
	calls[1](true);
	assert.equal(await retry, true);
	assert.deepEqual(store.read().profile, initial);
	assert.equal(store.read().failed, false);
});

test("Do not replay a queued snapshot over a concurrent update or removal", async () => {
	for (const remote of [initial, null]) {
		const { store, sent, calls, send } = recorder();
		store.receive(custom, send);
		store.edit("width", "full");
		store.edit("width", "compact");
		store.receive(remote, send);
		calls[0](true);
		await Promise.resolve();
		assert.deepEqual(store.read(), { profile: remote, saving: false, status: "ready", failed: true });
		assert.equal(sent.length, 1);
	}
});

test("An echo followed by a remote revert also cancels the queued write", async () => {
	const { store, sent, calls, send } = recorder();
	store.receive(custom, send);
	store.edit("width", "full");
	store.edit("sidebar", true);
	store.receive({ ...custom, width: "full" }, send);
	store.receive(copy(custom), send);
	calls[0](true);
	await Promise.resolve();
	assert.deepEqual(store.read().profile, custom);
	assert.equal(store.read().failed, true);
	assert.equal(sent.length, 1);
});
test("Disconnect holds the last confirmed settings read-only and ignores late replies from another visit", async () => {
	const { store, sent, calls, send } = recorder();
	store.receive(custom, send);
	const old = store.replace(custom, initial);
	store.disconnect();
	assert.deepEqual(store.read(), { profile: custom, status: "offline", saving: false, failed: true });
	assert.equal(await store.replace(custom, null), false);
	store.edit("showCommands", true);
	assert.equal(sent.length, 1);
	store.clear();
	assert.deepEqual(store.read(), { profile: null, status: "loading", saving: false, failed: false });
	store.receive(null, send);
	calls[0](true);
	assert.equal(await old, false);
	assert.equal(store.read().profile, null);
	assert.equal(store.read().failed, false);
});

test("Assistant undo compares the changed records by value; an unrelated edit survives, a conflict blocks the whole undo", () => {
	const applied: Settings = { ...custom, appearance: initial.appearance, width: "full" };
	const remote: Settings = { ...copy(applied), shortcuts: [], showDock: null };
	assert.deepEqual(mergeChanges(remote, applied, custom), { ...custom, shortcuts: [], showDock: null });
	assert.equal(mergeChanges({ ...remote, width: "normal" }, applied, custom), undefined);
	assert.equal(mergeChanges(remote, applied, copy(applied)), undefined);
	assert.deepEqual(remote, { ...applied, shortcuts: [], showDock: null });
});

test("Earlier v1 profiles get automatic rail choices without a write or a loss of customizations", () => {
	const { alignSessions, showChevrons, ...older } = custom;
	assert.equal(alignSessions, null);
	assert.equal(showChevrons, null);
	const decoded = decodeProfile({ version: 1, value: older });
	assert.deepEqual(decoded, custom);
	assert.equal(Object.hasOwn(older, "alignSessions"), false);
	for (const key of ["showChevrons", "alignSessions"]) {
		for (const choice of [true, false, null])
			assert.deepEqual(decodeProfile({ version: 1, value: { ...older, [key]: choice } }), {
				...custom,
				[key]: choice,
			});
		assert.equal(decodeProfile({ version: 1, value: { ...older, [key]: "false" } }), undefined);
	}
});
