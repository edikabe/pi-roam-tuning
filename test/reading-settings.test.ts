import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { defaultReading, modes, type Reading, readingSchema, times } from "../src/reading/options.ts";
import { slots } from "../src/sync/local.ts";
import { decodeProfile, initial, profile, type Settings } from "../src/sync/profile.ts";
import { ProfileStore } from "../src/sync/store.ts";

const read = (reading: unknown) => decodeProfile({ version: 1, value: { ...initial, reading } });

test("Reading defaults to native on both storage paths; every switch is independent of the mode", () => {
	assert.deepEqual(defaultReading, { mode: "native", breadcrumbs: false, times: "native", zen: false });
	assert.deepEqual(slots.reading.initial, defaultReading);
	assert.deepEqual(initial.reading, defaultReading);
	assert.equal(slots.reading.stored?.version, 1);
	assert.equal(slots.reading.stored?.schema, readingSchema);
	assert.deepEqual(modes, ["native", "flow", "outline", "focus"]);
	assert.deepEqual(times, ["native", "hover", "always"]);
	for (const mode of modes)
		for (const display of times)
			for (const breadcrumbs of [false, true])
				for (const zen of [false, true]) {
					const reading: Reading = { mode, breadcrumbs, times: display, zen };
					assert.equal(checkValue(readingSchema, reading), undefined);
					assert.deepEqual(read(reading), { ...initial, reading });
				}
});

test("Invalid settings and conversation-specific data are refused, not silently replaced with defaults", () => {
	for (const reading of [
		null,
		{},
		{ mode: "native", times: "native", zen: false },
		{ ...defaultReading, mode: "compact" },
		{ ...defaultReading, times: "off" },
		{ ...defaultReading, breadcrumbs: "false" },
		{ ...defaultReading, zen: 1 },
		{ ...defaultReading, question: 3 },
	]) {
		assert.notEqual(checkValue(readingSchema, reading), undefined);
		assert.equal(read(reading), undefined);
	}
});

test("Loading a pre-reading v1 profile never migrates or uploads it; the next edit and reset use v1", async () => {
	assert.equal(profile.version, 1);
	const { reading, ...previous } = { ...initial, width: "wide" as const, showDock: false };
	const wire = { version: 1, value: previous };
	const decoded = decodeProfile(wire);
	assert.ok(decoded);
	assert.deepEqual(decoded, { ...previous, reading: defaultReading });
	assert.equal(Object.hasOwn(previous, "reading"), false);
	const sent: (Settings | null)[] = [];
	const store = new ProfileStore();
	store.receive(decoded, async (value) => {
		sent.push(value);
		return true;
	});
	store.edit("reading", reading);
	assert.deepEqual(sent, []);
	const next = { ...previous, reading: { ...reading, mode: "outline" as const, zen: true } };
	store.edit("reading", next.reading);
	await Promise.resolve();
	assert.deepEqual(store.read().profile, next);
	assert.equal(await store.replace(next, initial), true);
	assert.deepEqual(sent, [next, initial]);
	assert.deepEqual(store.read().profile?.reading, defaultReading);
});
