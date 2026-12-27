import assert from "node:assert/strict";
import { test } from "node:test";
import { epochOf, type KindName, kindNameOf, type RolePlaceRow } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { editableType, styleTargets } from "../src/targets.ts";
import { Space } from "./space-fixture/contract.ts";

const present = { kind: "present", touchedAt: epochOf(0), attention: "none", summary: null, marks: {} } as const;
test("The two menu actions are exclusive and never offered on inert, unrelated or thing rows", () => {
	const row = { kind: "workspace", workspaceKind: Space.name, presence: present } as const;
	assert.equal(editableType(row), "space");
	assert.equal(editableType({ ...row, workspaceKind: Project.name }), "project");
	const lookalike = kindNameOf("other.spaces.space");
	assert.ok(lookalike);
	assert.equal(editableType({ ...row, workspaceKind: lookalike }), undefined);
	for (const workspaceKind of [Space.name, Project.name])
		assert.equal(editableType({ ...row, workspaceKind, presence: { kind: "inert" } }), undefined);
	assert.equal(editableType({ kind: "thing" }), undefined);
});

test("The style picker keeps nested paths, distinguishes identical names and only uses the current reader’s rows", () => {
	const root = { name: "Root", workspace: ids.workspace("root") };
	function row(id: string, kind: KindName, name: string, parent?: RolePlaceRow): RolePlaceRow {
		const node = { name, workspace: ids.workspace(id) };
		return { ...node, kind, role: "viewer", path: [...(parent?.path ?? [root]), node] };
	}
	const folder = row("folder", Project.name, "Studio");
	const space = row("space", Space.name, "Studio");
	const child = row("child", Space.name, "Photos", space);
	const otherKind = kindNameOf("other.spaces.space");
	assert.ok(otherKind);
	const other = row("other", otherKind, "Studio");
	assert.deepEqual(styleTargets([folder, space, child, other]), [
		{ type: "project", id: folder.workspace, title: "Studio" },
		{ type: "space", id: space.workspace, title: "Studio" },
		{ type: "space", id: child.workspace, title: "Studio › Photos" },
	]);
	assert.deepEqual(styleTargets([{ ...child, name: "New", path: [] }]), [
		{ type: "space", id: child.workspace, title: "New" },
	]);
	assert.deepEqual(styleTargets([]), []);
});
