import { type Settings, same } from "../sync/profile.ts";
export type Handles = {
	[K in keyof Settings]: { ready: () => boolean; read: () => Settings[K]; set: (next: Settings[K]) => boolean };
};
export function write(handles: Handles, before: Settings, after: Settings) {
	const changed = (Object.keys(before) as (keyof Settings)[]).filter((key) => before[key] !== after[key]);
	// Preflight every affected slot before the first synchronous write. Never undo over later edits.
	if (!changed.length || changed.some((key) => !handles[key].ready() || handles[key].read() !== before[key]))
		return "conflict";
	function save<K extends keyof Settings>(key: K) {
		return handles[key].set(after[key]);
	}
	let persisted = true;
	for (const key of changed) if (!save(key)) persisted = false;
	return persisted ? "saved" : "temporary";
}

// A live snapshot is a fresh object. Compare the affected records by value, preserving
// edits made to unrelated records on other devices since the suggestion was applied.
export function mergeChanges(current: Settings, before: Settings, after: Settings): Settings | undefined {
	const next = { ...current };
	function copy<K extends keyof Settings>(key: K) {
		next[key] = after[key];
	}
	let changed = false;
	for (const key of Object.keys(before) as (keyof Settings)[]) {
		if (same(before[key], after[key])) continue;
		if (!same(before[key], current[key])) return undefined;
		copy(key);
		changed = true;
	}
	return changed ? next : undefined;
}
