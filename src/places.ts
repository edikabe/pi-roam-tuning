import type { RolePlaceRow, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { useNames, useRolePlaces } from "@earendil-works/pi-roam/v1/web";
export type Place = { id: WorkspaceId; title: string };
// The panel and the suggestion card must resolve the same accessible projects and paths.
export function usePlaces(root: WorkspaceId) {
	const names = useNames();
	const places = useRolePlaces(root, { containers: true });
	function place(row: RolePlaceRow): Place {
		return {
			id: row.workspace,
			title:
				row.path.length > 1
					? row.path
							.slice(1)
							.map((p) => p.name)
							.join(" › ")
					: names.place(row.kind, row.name),
		};
	}
	const projects = places.kind === "ready" ? places.rows.filter((r) => r.kind === Project.name).map(place) : [];
	const global = places.kind === "ready" ? places.rows.find((r) => r.workspace === root) : undefined;
	return { status: places.kind, projects, global: global ? place(global) : undefined };
}
