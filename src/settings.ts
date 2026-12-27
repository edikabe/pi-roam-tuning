import { arr, bool, nullable, oneOf } from "@earendil-works/pi-roam/v1";
import { type FolderStyle, folderStyle, limit, link, type Pin, widths } from "./preferences.ts";

export { type FolderStyle, limit, type Pin, updateFolder, widths } from "./preferences.ts";

import { slotOf, useHost, useMe, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { appearance } from "./appearance/options.ts";
import { preview, useShown } from "./assistant/overlay.ts";
import { policy } from "./assistant/policy.ts";
import { tuning } from "./plugin.ts";

function toggle(name: string) {
	return tuning.pageSlot<boolean>(name, { initial: true, stored: { version: 1, schema: bool() } });
}
// Keep the original 0.1.0 slot intact, including a previous opt-out.
export const sidebar = toggle("plugins-sidebar");
export const showCommands = toggle("plugin-commands");
export const showColors = toggle("folder-colors");
// Do not introduce a new bar for other people unless they opt in themselves.
export const showDock = tuning.pageSlot<boolean | null>("show-dock", {
	initial: null,
	stored: { version: 1, schema: nullable(bool()) },
});
export function useDockToggle(live = false) {
	const me = useMe();
	const [stored, set] = usePageSlot(showDock);
	const shown = useShown("showDock", stored);
	const choice = live ? shown : stored;
	return [choice ?? (me?.kind === "person" && me.owner), set] as const;
}

export const width = tuning.pageSlot<(typeof widths)[number]>("chat-width", {
	initial: "normal",
	stored: { version: 1, schema: oneOf(...widths) },
});

// More accepted values, same version-1 records and all original keys.
export const folders = tuning.pageSlot<FolderStyle[]>("folders", {
	initial: [],
	stored: { version: 1, schema: arr(folderStyle) },
});
// null follows the installed defaults; [] explicitly means no shortcuts.
export const shortcuts = tuning.pageSlot<Pin[] | null>("shortcuts", {
	initial: null,
	stored: { version: 1, schema: nullable(arr(link, { max: limit })) },
});
export function useReset() {
	const host = useHost();
	return () => {
		slotOf(host, preview).remove();
		slotOf(host, policy).remove();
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
