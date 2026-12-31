import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { colors } from "../src/palette-data.ts";
import { badgeAttributes, hasPulse, positions, pulseBadges, shapes } from "../src/rail/pulse.ts";

test("Only the Pulse activity contribution enables the optional editor", () => {
	assert.equal(hasPulse(undefined), false);
	assert.equal(hasPulse([{ part: "other.activity" }, { part: "edikabe.pulse.extra" }]), false);
	assert.equal(hasPulse([{ part: "edikabe.pulse.activity" }]), true);
});
test("A separate browser slot defaults to no override, including after switching off", () => {
	assert.equal(pulseBadges.stored?.version, 1);
	assert.deepEqual(pulseBadges.initial, { enabled: false, shape: "count", color: "plain", position: "after" });
	assert.deepEqual(badgeAttributes({ ...pulseBadges.initial, shape: "dot", color: "iris", position: "end" }), {});
});
test("All shape, position and tint combinations have a closed schema with no count or id", () => {
	const schema = pulseBadges.stored?.schema;
	assert.ok(schema);
	for (const shape of shapes)
		for (const position of positions)
			for (const color of colors) {
				const value = { enabled: true, shape, position, color };
				assert.equal(checkValue(schema, value), undefined);
				assert.deepEqual(badgeAttributes(value), {
					"data-tuning-pulse-shape": shape,
					"data-tuning-pulse-position": position,
					"data-tuning-pulse-tint": color === "plain" ? undefined : color,
				});
			}
	for (const invalid of [
		{ enabled: 1 },
		{ shape: "text" },
		{ position: "unknown" },
		{ color: "url(bad)" },
		{ count: 33 },
		{ id: "x" },
	])
		assert.ok(checkValue(schema, { ...pulseBadges.initial, ...invalid }));
});
