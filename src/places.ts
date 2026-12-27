import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useNames, useRolePlaces } from "@earendil-works/pi-roam/v1/web";
import { styleTargets } from "./targets.ts";
export type Place = { id: WorkspaceId; title: string };
// Preferences and Assistant both derive the target type and path from the reader's own list.
export function usePlaces(root: WorkspaceId) {
	const names = useNames();
	const places = useRolePlaces(root, { containers: true });
	const rows = places.kind === "ready" ? places.rows : [];
	const global = rows.find((row) => row.workspace === root);
	return {
		status: places.kind,
		targets: styleTargets(rows),
		global: global ? { id: global.workspace, title: names.place(global.kind, global.name) } : undefined,
	};
}
