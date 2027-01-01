import { basename } from "node:path";

const excluded = new Set([".git", ".worktrees", "node_modules", "test", "package.json", "package-lock.json"]);

export function sourceOnly(path: string) {
	return !excluded.has(basename(path));
}
