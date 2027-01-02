import assert from "node:assert/strict";
import { test } from "node:test";
import { fromStart, lateShift, prependShift } from "../src/reading/stability.ts";

test("earlier pages: missing anchor, native anchor, rounding, unwanted jump to end", () => {
	assert.equal(prependShift(640, 0, false), 640);
	assert.equal(prependShift(640, 640, false), 0);
	assert.equal(prependShift(640, 639.6, false), 0);
	assert.equal(prependShift(640, 1440, true), -800);
});
test("ignore ongoing manual motion, trim and unchanged geometry", () => {
	for (const movement of [-72, 100]) assert.equal(prependShift(640, movement, false), 0);
	for (const change of [-640, 0, 0.2]) assert.equal(prependShift(change, 0, false), 0);
});
test("top coordinate is independent of viewport origin", () => {
	const box = { clientHeight: 800, scrollHeight: 2600, scrollTop: 1200, dataset: {} };
	assert.equal(fromStart(box), 1200);
	assert.equal(fromStart({ ...box, dataset: { reversed: "" }, scrollTop: -600 }), 1200);
	assert.equal(fromStart({ ...box, dataset: { reversed: "" }, clientHeight: 704, scrollTop: -600 }), 1296);
});

test("late layout: compensate above the viewport without stealing an upward wheel step", () => {
	assert.equal(lateShift(18, 0, 18), 18);
	assert.equal(lateShift(14, -11, 14), 14);
	assert.equal(lateShift(-32, 0, -32), -32);
});
test("late layout: leave native anchoring, unrelated growth, rounding and ambiguous motion alone", () => {
	assert.equal(lateShift(18, 18, 18), 0);
	assert.equal(lateShift(0, 0, 18), 0);
	assert.equal(lateShift(18, 0, 42), 0);
	assert.equal(lateShift(0.5, 0, 1), 0);
	assert.equal(lateShift(18, 6, 18), 0);
});
