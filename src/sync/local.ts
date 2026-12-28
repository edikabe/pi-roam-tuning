import { arr, bool, nullable, oneOf } from "@earendil-works/pi-roam/v1";
import { type PageSlot, slotOf, useHost, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { appearance } from "../appearance/options.ts";
import { favoriteSchema, native, organizationSchema } from "../organization/options.ts";
import { tuning } from "../plugin.ts";
import { type FolderStyle, folderStyle, limit, link, type Pin, widths } from "../preferences.ts";
import { bookmarkSchema } from "../reading/bookmarks.ts";
import { defaultReading, readingSchema } from "../reading/options.ts";
import { positionsSchema } from "../reading/positions.ts";
import type { Settings } from "./profile.ts";

function toggle(name: string) {
	return tuning.pageSlot<boolean>(name, { initial: true, stored: { version: 1, schema: bool() } });
}
// Keep the original 0.1.0 slot intact, including a previous opt-out.
export const sidebar = toggle("plugins-sidebar");
export const showCommands = toggle("plugin-commands");
export const showColors = toggle("folder-colors");
// Automatic rail options are on for the owner. Never opt other people in for them.
function automatic(name: string) {
	return tuning.pageSlot<boolean | null>(name, { initial: null, stored: { version: 1, schema: nullable(bool()) } });
}
export const showDock = automatic("show-dock");
const showChevrons = automatic("show-chevrons");
const alignSessions = automatic("align-sessions");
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
const reading = tuning.pageSlot<Settings["reading"]>("reading", {
	initial: defaultReading,
	stored: { version: 1, schema: readingSchema },
});
const positions = tuning.pageSlot<Settings["positions"]>("positions", {
	initial: [],
	stored: { version: 1, schema: positionsSchema },
});
const bookmarks = tuning.pageSlot<Settings["bookmarks"]>("bookmarks", {
	initial: [],
	stored: { version: 1, schema: arr(bookmarkSchema) },
});
const organization = tuning.pageSlot<Settings["organization"]>("organization", {
	initial: native,
	stored: { version: 1, schema: organizationSchema },
});
const favorites = tuning.pageSlot<Settings["favorites"]>("favorites", {
	initial: [],
	stored: { version: 1, schema: arr(favoriteSchema) },
});
// One mapping for every reader and writer, including migration and Assistant transactions.
export const slots: { [K in keyof Settings]: PageSlot<Settings[K]> } = {
	appearance,
	folders,
	width,
	sidebar,
	showCommands,
	showColors,
	showChevrons,
	alignSessions,
	showDock,
	reading,
	positions,
	bookmarks,
	organization,
	favorites,
	shortcuts,
};

export function useLocalHandles() {
	const host = useHost();
	return {
		appearance: slotOf(host, appearance),
		folders: slotOf(host, folders),
		width: slotOf(host, width),
		sidebar: slotOf(host, sidebar),
		showCommands: slotOf(host, showCommands),
		showColors: slotOf(host, showColors),
		showDock: slotOf(host, showDock),
		showChevrons: slotOf(host, showChevrons),
		alignSessions: slotOf(host, alignSessions),
		reading: slotOf(host, reading),
		positions: slotOf(host, positions),
		bookmarks: slotOf(host, bookmarks),
		organization: slotOf(host, organization),
		favorites: slotOf(host, favorites),
		shortcuts: slotOf(host, shortcuts),
	};
}
// Read only stored preferences, never the temporary values shown during an Assistant preview.
export function useLocalSettings(): Settings {
	return {
		appearance: usePageSlot(appearance)[0],
		folders: usePageSlot(folders)[0],
		width: usePageSlot(width)[0],
		sidebar: usePageSlot(sidebar)[0],
		showCommands: usePageSlot(showCommands)[0],
		showColors: usePageSlot(showColors)[0],
		showDock: usePageSlot(showDock)[0],
		showChevrons: usePageSlot(showChevrons)[0],
		alignSessions: usePageSlot(alignSessions)[0],
		reading: usePageSlot(reading)[0],
		positions: usePageSlot(positions)[0],
		bookmarks: usePageSlot(bookmarks)[0],
		organization: usePageSlot(organization)[0],
		favorites: usePageSlot(favorites)[0],
		shortcuts: usePageSlot(shortcuts)[0],
	};
}
