import { attention, type PathRow, plugin, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { targetsByKind } from "../targets.ts";
export const working = plugin("edikabe.tuning").selection("working", {
	kinds: [SessionWorkspace],
	depth: "below",
	where: attention("working"),
	sort: [{ by: "touchedAt", dir: "desc" }],
});
export type Path = readonly Pick<PathRow, "workspace" | "kind" | "present">[];
export function activeFolders(
	root: WorkspaceId,
	rows: readonly { row: WorkspaceId; parent: WorkspaceId }[],
	paths: ReadonlyMap<WorkspaceId, Path>,
) {
	const result = new Set<string>();
	for (const { row, parent } of rows) {
		const path = paths.get(row);
		const last = path?.at(-1);
		// Selection and location updates need not arrive together on a move.
		if (
			!path ||
			!last?.present ||
			last.workspace !== row ||
			last.kind !== SessionWorkspace.name ||
			path.at(-2)?.workspace !== parent
		)
			continue;
		const start = path.findIndex((p) => p.workspace === root);
		if (start < 0) continue;
		for (const place of path.slice(start + 1, -1))
			if (place.present && targetsByKind.has(place.kind)) result.add(place.workspace);
	}
	return result;
}
