import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { defaults, type Look } from "../appearance/values.ts";
import { symbols } from "../palette-data.ts";
import { type FolderStyle, type Pin, updateFolder } from "../preferences.ts";
import type { Settings } from "../sync/profile.ts";
import type { NamedTarget } from "../targets.ts";
import type { Capabilities, Policy } from "./policy.ts";
import type { Proposal } from "./proposal.ts";

export type { Settings } from "../sync/profile.ts";
export type Access = Capabilities & {
	policy: Policy;
	targets: ReadonlyMap<WorkspaceId, NamedTarget>;
	pins: ReadonlyMap<string, string>;
};
export const pinKey = (p: Pin) => `${p.type}:${p.id}`;
export type Simple = Exclude<
	keyof Settings,
	"appearance" | "folders" | "shortcuts" | "organization" | "favorites" | "reading" | "bookmarks" | "positions"
>;
export type Change = { id: string; put: (draft: Settings) => void } & (
	| {
			key: keyof Look | Simple;
			before: Look[keyof Look] | Settings[Simple];
			after: Look[keyof Look] | Settings[Simple];
	  }
	| { key: "folder"; target: NamedTarget; before: FolderStyle; after: FolderStyle }
	| { key: "shortcuts"; before: Pin[] | null; after: Pin[] | null }
);

function sameShortcuts(next: Pin[] | null, saved: Pin[] | null) {
	if (!next || !saved) return next === saved;
	return next.length === saved.length && next.every((pin, i) => pinKey(pin) === pinKey(saved[i]));
}
const lookKeys = Object.keys(defaults) as (keyof Look)[];
// Build the diff on the reader's page. A reset is expanded, not a bypass for opt-outs or invisible places.
export function plan(request: Proposal, base: Settings, access: Access) {
	const { owner, coding, policy, targets, pins } = access;
	const rail = coding && access.rootVisible;
	const rows: Change[] = [];
	let blocked = false;
	if (request.reset && !policy.restore) return { rows, blocked: true };
	const all = request.reset === "all";
	const input: Proposal = all
		? {
				...defaults,
				width: "normal",
				sidebar: true,
				showCommands: true,
				showColors: true,
				showDock: null,
				shortcuts: null,
				folders: base.folders.map(({ workspace }) => ({ workspace, color: "plain", symbol: "" })),
			}
		: request.reset
			? defaults
			: request;
	function allow(permitted: boolean) {
		if (!permitted) blocked = true;
		return permitted;
	}
	function appearance<K extends keyof Look>(key: K) {
		const after = input[key];
		const before = base.appearance[key];
		if (after === undefined || before === after) return;
		const general =
			key === "theme" || key === "accent" || key === "corners" || key === "reduceMotion" || key === "docsFont";
		const layout = key === "distinguish" || key === "highlight";
		if (!allow((general || coding) && (layout ? policy.layout : policy.style))) return;
		rows.push({
			id: key,
			key,
			before,
			after,
			put(draft) {
				draft.appearance = { ...draft.appearance, [key]: after };
			},
		});
	}
	for (const key of lookKeys) appearance(key);
	function setting<K extends Simple>(key: K, after: Settings[K] | undefined, enabled: boolean) {
		const before = base[key];
		if (after === undefined || before === after || !allow(enabled)) return;
		rows.push({
			id: key,
			key,
			before,
			after,
			put(draft) {
				draft[key] = after;
			},
		});
	}
	setting("width", input.width, coding && policy.layout);
	setting("sidebar", input.sidebar, coding && owner && policy.layout);
	setting("showChevrons", all ? null : input.showChevrons, coding && policy.layout);
	setting("alignSessions", all ? null : input.alignSessions, coding && policy.layout);
	setting("showCommands", input.showCommands, owner && policy.links);
	setting("showDock", input.showDock, rail && policy.links);
	setting("showColors", input.showColors, rail && policy.projects);
	for (const item of input.folders ?? []) {
		const workspace = item.workspace;
		const target = targets.get(workspace);
		if (!allow(rail && policy.projects && target !== undefined) || target === undefined) continue;
		const before: FolderStyle = base.folders.find((f) => f.workspace === workspace) ?? {
			workspace,
			color: "plain",
			symbol: "",
		};
		const symbol = item.symbol === undefined ? before.symbol : symbols.find((id) => id === item.symbol);
		if (symbol === undefined) {
			blocked = true;
			continue;
		}
		const after = { workspace, color: item.color ?? before.color, symbol };
		if (after.symbol === before.symbol && after.color === before.color) continue;
		rows.push({
			key: "folder",
			id: `folder:${workspace}`,
			target,
			before,
			after,
			put(draft) {
				draft.folders = updateFolder(draft.folders, after);
			},
		});
	}
	const next = input.shortcuts;
	if (
		next !== undefined &&
		!sameShortcuts(next, base.shortcuts) &&
		allow(rail && policy.links && (!next || next.every((p) => pins.has(pinKey(p)))))
	) {
		rows.push({
			id: "shortcuts",
			key: "shortcuts",
			before: base.shortcuts,
			after: next,
			put(draft) {
				draft.shortcuts = next;
			},
		});
	}
	return { rows, blocked };
}
export function selectChanges(base: Settings, rows: readonly Change[], excluded: ReadonlySet<string>) {
	const next = { ...base };
	let count = 0;
	for (const row of rows)
		if (!excluded.has(row.id)) {
			row.put(next);
			count++;
		}
	return { next, count };
}
