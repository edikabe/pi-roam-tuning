import type { Settings } from "./plan.ts";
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
