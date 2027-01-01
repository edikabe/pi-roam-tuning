import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { sourceOnly } from "./source-only.ts";

test("stage the current worktree but prune its nested checkouts", () => {
	const root = join("repo", ".worktrees", "feature");
	for (const name of [".worktrees", ".git", "test", "node_modules", "package.json", "package-lock.json"]) {
		assert.equal(sourceOnly(join(root, name)), false);
	}
	for (const name of ["src", "plugin.json", ".worktrees-notes"]) {
		assert.equal(sourceOnly(join(root, name)), true);
	}
});
