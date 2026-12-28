import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, epochOf } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { branchMenus, isBranch } from "../src/rail/branches.ts";
import { followExpansion } from "../src/rail/disclosures.ts";

const root = ids.workspace("root");
const workspace = ids.workspace("folder");
const folder = {
	kind: "workspace",
	workspace,
	workspaceKind: Project.name,
	name: "Folder",
	path: [root, workspace],
	presence: { kind: "present", touchedAt: epochOf(0), attention: "none", summary: null, marks: {} },
	access: { private: false, count: 1, elevated: 0 },
} as const satisfies RailRow;

test("A branch is a foldable tree row under this root, never an inert row, a selection or a stale path", () => {
	const rail = { rootPath: [root], folds: () => true };
	assert.ok(isBranch(folder, rail));
	const session = { ...folder, workspaceKind: SessionWorkspace.name };
	assert.ok(isBranch(session, rail));
	assert.ok(!isBranch(session, { ...rail, folds: () => false }));
	assert.ok(!isBranch({ ...session, access: undefined }, rail));
	assert.ok(!isBranch({ ...folder, presence: { kind: "inert" } }, rail));
	assert.ok(!isBranch({ ...folder, path: [root, ids.workspace("other")] }, rail));
	assert.ok(!isBranch(folder, { ...rail, rootPath: folder.path }));
	assert.ok(!isBranch(folder, { ...rail, rootPath: [ids.workspace("other")] }));
});

test("The row menu rechecks its rail on each action and never guesses between two owners", async () => {
	const { actions, bind } = branchMenus();
	const [collapse, expand] = actions;
	const links = { open: () => assert.fail("must not navigate") };
	assert.deepEqual(
		actions.map((action) => action.id),
		["edikabe.tuning.collapse-branch", "edikabe.tuning.expand-branch"],
	);
	assert.equal(collapse.appliesTo?.(folder), false);
	const calls: boolean[] = [];
	const remove = bind((row) => (row === folder ? (open) => calls.push(open) : undefined));
	assert.ok(expand.appliesTo?.(folder));
	await expand.run(folder, ctx, links);
	const other = bind(() => () => assert.fail("ambiguous rail"));
	assert.equal(expand.appliesTo?.(folder), false);
	await collapse.run(folder, ctx, links);
	other();
	await collapse.run(folder, ctx, links);
	remove();
	await expand.run(folder, ctx, links);
	assert.deepEqual(calls, [true, false]);
});

test("An expansion follows delayed children once, until cancelled or idle, including empty and failed loads", (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let visit: (node: object) => void = () => assert.fail();
	let released = 0;
	const watch = (add: typeof visit, signal: AbortSignal) => {
		visit = add;
		signal.addEventListener("abort", () => {
			released++;
		});
	};
	const opened: object[] = [];
	const start = () => followExpansion(watch, (node) => opened.push(node));
	const parent = { level: 1 };
	const child = { level: 2 };
	const cancel = start();
	visit(parent);
	t.mock.timers.tick(9500);
	visit(child);
	visit(parent);
	t.mock.timers.tick(9500);
	assert.equal(released, 0);
	visit(child);
	t.mock.timers.tick(500);
	visit({});
	cancel();
	assert.equal(released, 1);
	const stop = start();
	visit(child);
	stop();
	visit(parent);
	start();
	t.mock.timers.tick(10000);
	assert.equal(released, 3);
	assert.deepEqual(opened, [parent, child, child]);
	assert.throws(
		() =>
			followExpansion(
				(visit, signal) => {
					watch(visit, signal);
					throw new Error("failed");
				},
				() => assert.fail(),
			),
		/failed/,
	);
	assert.equal(released, 4);
});
