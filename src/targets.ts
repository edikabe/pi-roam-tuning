import { type KindName, kindNameOf, type RolePlaceRow, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";

// Optional integration by public workspace kind. Never load the other plugin or
// infer a space from its name, its path or its ability to contain sessions.
export const spaceKind = kindNameOf("edikabe.spaces.space");
export const targetsByKind: ReadonlyMap<KindName, TargetType> = new Map<KindName, TargetType>(
	spaceKind
		? [
				[Project.name, "project"],
				[spaceKind, "space"],
			]
		: [[Project.name, "project"]],
);
export type TargetType = "project" | "space";
export type NamedTarget = { type: TargetType; title: string };
export type StyleTarget = NamedTarget & { id: WorkspaceId };

type WorkspaceRow = Extract<RailRow, { kind: "workspace" }>;
type Candidate = { kind: "thing" } | Pick<WorkspaceRow, "kind" | "workspaceKind" | "presence">;
export function editableType(row: Candidate) {
	return row.kind === "workspace" && row.presence.kind === "present"
		? targetsByKind.get(row.workspaceKind)
		: undefined;
}
// RolePlaces already limits the input to present workspaces the reader can reach.
export function styleTargets(rows: readonly RolePlaceRow[]): StyleTarget[] {
	return rows.flatMap((row) => {
		const type = targetsByKind.get(row.kind);
		if (!type) return [];
		const title =
			row.path.length > 1
				? row.path
						.slice(1)
						.map((p) => p.name)
						.join(" › ")
				: row.name;
		return [{ id: row.workspace, type, title }];
	});
}
