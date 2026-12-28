import type { KindName } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import type { PagedHold, TargetNamesAnswer } from "@earendil-works/pi-roam/v1/web";
import type { LevelModel, LevelThings, RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { targetsByKind } from "../targets.ts";
import type { Favorite } from "./options.ts";

// Only the rows actually displayed by Pi's paged Pinned section leave this level.
export function divide(level: Pick<LevelModel, "sessions" | "places">, pinned: ReadonlySet<string>) {
	const groups: { projects: RailRow[]; spaces: RailRow[]; other: RailRow[] } = { projects: [], spaces: [], other: [] };
	for (const row of level.places) {
		const type = row.kind === "workspace" ? targetsByKind.get(row.workspaceKind) : undefined;
		groups[type === "project" ? "projects" : type === "space" ? "spaces" : "other"].push(row);
	}
	return { ...groups, sessions: level.sessions.filter((row) => !pinned.has(row.workspace)) };
}
export function asFavorite(row: RailRow): Favorite | undefined {
	if (row.kind === "thing")
		return row.letIn && !row.hidden && row.from === null ? { type: "thing", id: row.thing } : undefined;
	return row.presence.kind === "present" &&
		(row.workspaceKind === SessionWorkspace.name || targetsByKind.has(row.workspaceKind))
		? { type: "workspace", id: row.workspace }
		: undefined;
}
export function size(data: Extract<LevelThings, { kind: "ready" }>, all: boolean) {
	return (
		data.content.length +
		(all ? data.here.reduce((n, g) => n + g.rows.length, 0) + data.aboveCount + data.hidden.length : 0)
	);
}

// A saved reference is not evidence that the viewer can still open this target.
export function resolveFavorite(
	item: Favorite,
	targets: Pick<TargetNamesAnswer, "workspaces" | "things">,
	mode: RailModel["thingsShown"],
	hasView: (kind: KindName) => boolean,
	history = false,
) {
	if (item.type === "workspace") {
		const place = targets.workspaces.get(item.id);
		if (!place?.present || (history && place.kind !== SessionWorkspace.name)) return;
		return { kind: place.kind, name: place.name, target: { kind: "workspace", workspace: place.workspace } } as const;
	}
	if (history || mode === "none") return;
	const thing = targets.things.get(item.id);
	if (!thing || (mode === "content" && !hasView(thing.kind))) return;
	return {
		kind: thing.kind,
		name: thing.name,
		target: { kind: "thing", workspace: thing.workspace, thing: thing.thing },
	} as const;
}

// A partial page is a lower bound, and an unavailable archive is not an empty one.
export function archiveCount(archive: PagedHold<unknown>, locale?: string) {
	if (archive.kind !== "ready" || (archive.moreAfter && !archive.rows.length)) return undefined;
	return archive.rows.length.toLocaleString(locale) + (archive.moreAfter ? "+" : "");
}
