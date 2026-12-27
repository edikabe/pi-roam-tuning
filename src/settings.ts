import {
	arr,
	bool,
	lit,
	nullable,
	obj,
	oneOf,
	type Static,
	ThingId,
	union,
	ViewId,
	WorkspaceId,
} from "@earendil-works/pi-roam/v1";
import { slotOf, useHost, useMe, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { appearance } from "./appearance/options.ts";
import { colors, symbols } from "./palette.ts";
import { tuning } from "./plugin.ts";

function toggle(name: string) {
	return tuning.pageSlot<boolean>(name, { initial: true, stored: { version: 1, schema: bool() } });
}
// Keep the original 0.1.0 slot intact, including a previous opt-out.
export const sidebar = toggle("plugins-sidebar");
export const showCommands = toggle("plugin-commands");
export const showColors = toggle("folder-colors");
// Do not introduce a new bar for other people unless they opt in themselves.
const showDock = tuning.pageSlot<boolean | null>("show-dock", {
	initial: null,
	stored: { version: 1, schema: nullable(bool()) },
});
export function useDockToggle() {
	const me = useMe();
	const [choice, set] = usePageSlot(showDock);
	return [choice ?? (me?.kind === "person" && me.owner), set] as const;
}

export const widths = ["compact", "normal", "wide", "full"] as const;
export const width = tuning.pageSlot<(typeof widths)[number]>("chat-width", {
	initial: "normal",
	stored: { version: 1, schema: oneOf(...widths) },
});

// More accepted values, same version-1 records and all original keys.
const folderStyle = obj({ workspace: WorkspaceId, color: oneOf(...colors), symbol: oneOf(...symbols) });
export type FolderStyle = Static<typeof folderStyle>;
export const folders = tuning.pageSlot<FolderStyle[]>("folders", {
	initial: [],
	stored: { version: 1, schema: arr(folderStyle) },
});
export function updateFolder(all: FolderStyle[], style: FolderStyle) {
	const others = all.filter((s) => s.workspace !== style.workspace);
	return style.color === "plain" && !style.symbol ? others : [...others, style];
}

export const limit = 8;
const link = union([obj({ type: lit("app"), id: ViewId }), obj({ type: lit("thing"), id: ThingId })]);
export type Pin = Static<typeof link>;
// null follows the installed defaults; [] explicitly means no shortcuts.
export const shortcuts = tuning.pageSlot<Pin[] | null>("shortcuts", {
	initial: null,
	stored: { version: 1, schema: nullable(arr(link, { max: limit })) },
});
export function useReset() {
	const host = useHost();
	return () => {
		slotOf(host, appearance).remove();
		slotOf(host, sidebar).remove();
		slotOf(host, showCommands).remove();
		slotOf(host, showColors).remove();
		slotOf(host, showDock).remove();
		slotOf(host, width).remove();
		slotOf(host, folders).remove();
		slotOf(host, shortcuts).remove();
	};
}
