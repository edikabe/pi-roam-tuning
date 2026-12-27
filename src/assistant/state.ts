import { slotOf, useHost, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { appearance } from "../appearance/options.ts";
import { folders, shortcuts, showColors, showCommands, showDock, sidebar, width } from "../settings.ts";
import type { Settings } from "./plan.ts";
import { type Handles, write } from "./transaction.ts";

export function useSettings() {
	const host = useHost();
	const saved: Settings = {
		appearance: usePageSlot(appearance)[0],
		folders: usePageSlot(folders)[0],
		width: usePageSlot(width)[0],
		sidebar: usePageSlot(sidebar)[0],
		showCommands: usePageSlot(showCommands)[0],
		showColors: usePageSlot(showColors)[0],
		showDock: usePageSlot(showDock)[0],
		shortcuts: usePageSlot(shortcuts)[0],
	};
	function commit(before: Settings, after: Settings) {
		const handles: Handles = {
			appearance: slotOf(host, appearance),
			folders: slotOf(host, folders),
			width: slotOf(host, width),
			sidebar: slotOf(host, sidebar),
			showCommands: slotOf(host, showCommands),
			showColors: slotOf(host, showColors),
			showDock: slotOf(host, showDock),
			shortcuts: slotOf(host, shortcuts),
		};
		return write(handles, before, after);
	}
	return { saved, commit };
}
