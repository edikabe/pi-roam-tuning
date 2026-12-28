import { arr, str, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";
// Navigation state is never part of a profile or an Assistant proposal.
export const recent = tuning.pageSlot<WorkspaceId[]>("recent", {
	initial: [],
	stored: { version: 1, schema: arr(WorkspaceId, { max: 5 }) },
});
export const foldLimit = 500;
export const collapsed = tuning.pageSlot<string[]>("collapsed", {
	initial: [],
	stored: { version: 1, schema: arr(str(), { max: foldLimit }) },
});

// Existing v1 keys mean closed. An explicit opening needs its own key only
// for groups whose default can change. Neither opening a folder nor reading
// the preference creates a choice. Older readers ignore the new namespace.
const openedKey = (root: WorkspaceId, id: string) => `${root}:open:${id}`;
export function isFolded(keys: ReadonlySet<string>, root: WorkspaceId, id: string, initiallyClosed: boolean) {
	return keys.has(`${root}:${id}`) || (initiallyClosed && !keys.has(openedKey(root, id)));
}
export function setFolded(previous: string[], root: WorkspaceId, id: string, closed: boolean, rememberOpen: boolean) {
	const key = `${root}:${id}`;
	const opened = openedKey(root, id);
	const next = previous.filter((value) => value !== key && value !== opened);
	if (closed) next.push(key);
	else if (rememberOpen) next.push(opened);
	return next.slice(-foldLimit);
}

// Collapse all in one bounded write. Keep top sections even in a very large tree.
export function foldTogether(previous: string[], root: WorkspaceId, groups: readonly string[]) {
	if (!groups.length) return previous;
	const next = new Set(previous);
	for (const id of [...groups.filter((id) => id.includes(":")), ...groups.filter((id) => !id.includes(":"))]) {
		const key = `${root}:${id}`;
		next.delete(openedKey(root, id));
		next.delete(key);
		next.add(key);
	}
	return [...next].slice(-foldLimit);
}
