import assert from "node:assert/strict";
import { test } from "node:test";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { activeFolders, type Path } from "../src/rail/working.ts";
import { Space } from "./space-fixture/contract.ts";

const root = ids.workspace("root"),
	parent = ids.workspace("project"),
	space = ids.workspace("space"),
	inner = ids.workspace("inner");
const rows = ["a", "b"].map((id) => ({ row: ids.workspace(id), parent }));
function path(row: typeof root): Path {
	return [
		{ workspace: root, kind: Space.name, present: true },
		{ workspace: space, kind: Space.name, present: true },
		{ workspace: inner, kind: Space.name, present: true },
		{ workspace: parent, kind: Project.name, present: true },
		{ workspace: row, kind: SessionWorkspace.name, present: true },
	];
}
const paths = new Map(rows.map(({ row }) => [row, path(row)]));
test("Mark each ancestor once until the last session stops, scoped to the rail", () => {
	for (const running of [rows, rows.slice(1)])
		assert.deepEqual([...activeFolders(root, running, paths)], [space, inner, parent]);
	assert.deepEqual([...activeFolders(space, rows, paths)], [inner, parent]);
	assert.equal(activeFolders(root, [], paths).size, 0);
});
test("Ignore inaccessible, missing, moved and unrelated paths", () => {
	for (const item of rows) {
		const p = path(item.row);
		for (const candidate of [
			[],
			p.slice(1),
			p.slice(0, -1),
			p.map((v) => ({ ...v, present: false })),
			p.filter((v) => v.workspace !== parent),
		])
			assert.equal(activeFolders(root, [item], new Map([[item.row, candidate]])).size, 0);
		assert.deepEqual(
			[
				...activeFolders(
					root,
					[item],
					new Map([[item.row, p.map((v) => ({ ...v, present: v.workspace !== inner }))]]),
				),
			],
			[space, parent],
		);
	}
});
