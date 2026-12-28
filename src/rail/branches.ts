import { CompressIcon, OpenInFullIcon } from "@earendil-works/pi-roam/v1/web";
import type { RailAction, RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { groupMessages } from "../organization/messages.ts";
import { tuning } from "../plugin.ts";

export const branchItems = [
	{ id: tuning.id("collapse-branch"), label: "collapseBranch", icon: CompressIcon, expand: false },
	{ id: tuning.id("expand-branch"), label: "expandBranch", icon: OpenInFullIcon, expand: true },
] as const;

type Run = (expand: boolean) => void;
type Find = (row: RailRow) => Run | undefined;
export type BindRail = (find: Find) => () => void;
// Coding owns the context menu, ⋯ and touch sheet of a row. Its actions get
// the row, not a model: resolve it against the mounted rails of this facet.
export function branchMenus() {
	const rails = new Set<Find>();
	const resolve = (row: RailRow) => {
		let match: Run | undefined;
		for (const find of rails) {
			const run = find(row);
			if (!run) continue;
			// If two rails claim the same row, do not guess which one the menu came from.
			if (match) return;
			match = run;
		}
		return match;
	};
	const actions: RailAction[] = branchItems.map(({ id, label, icon, expand }, i) => ({
		id,
		title: groupMessages.message(label),
		icon,
		order: 70 + i,
		appliesTo: (row) => !!resolve(row),
		async run(row) {
			resolve(row)?.(expand);
		},
	}));
	const bind: BindRail = (find) => {
		rails.add(find);
		return () => {
			rails.delete(find);
		};
	};
	return { actions, bind };
}

// Selection rows (Pinned, Pulse) are links to the original, not branches.
export function isBranch(row: RailRow, model: Pick<RailModel, "folds" | "rootPath">) {
	return (
		row.kind === "workspace" &&
		row.presence.kind === "present" &&
		row.access !== undefined &&
		row.path.length > model.rootPath.length &&
		row.path.at(-1) === row.workspace &&
		model.rootPath.every((id, i) => row.path[i] === id) &&
		model.folds(row)
	);
}
