import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { collapsed, foldLimit, foldTogether } from "../src/organization/device.ts";
import { collapseAll, collapseSidebar } from "../src/rail/collapse.ts";
import { isLevel } from "../src/rail/disclosures.ts";

const root = ids.workspace("root");
test("Collapse all is an unbound Pi command, not a keyboard listener or a repeated toggle", () => {
	assert.equal(collapseAll.id, "edikabe.tuning.collapse-all");
	assert.equal(collapseAll.keys, undefined);
	assert.equal(collapseAll.repeats, undefined);
	assert.equal(collapseAll.args, undefined);
});
test("Collapse each group once, preserving prior closed folders and other roots", () => {
	const previous = ["other:projects", `${root}:spaces`, `${root}:resources:old`];
	const groups = ["projects", "spaces", "resources:example", "resources:example:above", "projects"];
	const result = foldTogether(previous, root, groups);
	assert.deepEqual(new Set(result), new Set([...previous, ...groups.map((id) => `${root}:${id}`)]));
	assert.equal(result.length, 6);
	assert.equal(previous.length, 3);
	assert.deepEqual(foldTogether(result, root, groups), result);
	assert.equal(foldTogether(previous, root, []), previous);
});
test("A large collapse keeps the top sections closed and stays inside the v1 local limit", () => {
	const result = foldTogether(["old"], root, [
		"projects",
		...Array.from({ length: foldLimit + 1 }, (_, i) => `resources:${i}`),
		"sessions",
	]);
	assert.equal(result.length, foldLimit);
	assert.ok(collapsed.stored?.schema);
	assert.equal(checkValue(collapsed.stored.schema, result), undefined);
	assert.ok(result.includes(`${root}:projects`) && result.includes(`${root}:sessions`));
});
test("Collapse ignores stale or missing workspace identities and a detached command scope", () => {
	assert.ok(isLevel("open", "open"));
	assert.ok(!isLevel("open", "other"));
	assert.ok(!isLevel("open", undefined));
	assert.ok(!isLevel(undefined, undefined));
	assert.ok(!isLevel("", ""));
	collapseSidebar(null, { root, toggle: () => assert.fail() }, () => assert.fail());
});
