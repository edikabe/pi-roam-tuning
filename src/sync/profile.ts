import { arr, bool, nullable, obj, oneOf, opt, plugin, type Static } from "@earendil-works/pi-roam/v1";
import { readPreferenceValue } from "@earendil-works/pi-roam/v1/preferences";
import { schema as appearance, defaults } from "../appearance/values.ts";
import { favoriteSchema, native, organizationSchema } from "../organization/options.ts";
import { folderStyle, limit, link, widths } from "../preferences.ts";
import { bookmarkSchema } from "../reading/bookmarks.ts";
import { defaultReading, readingSchema } from "../reading/options.ts";
import { positionsSchema } from "../reading/positions.ts";

// A single preference makes an Assistant selection (or a reset) one server write.
// This allowlist deliberately excludes device permissions, preview state and decisions.
const schema = obj({
	appearance,
	folders: arr(folderStyle),
	width: oneOf(...widths),
	sidebar: bool(),
	showCommands: bool(),
	showColors: bool(),
	showDock: nullable(bool()),
	// The first v1 profiles predate these two switches. Their absence means automatic.
	alignSessions: opt(nullable(bool())),
	showChevrons: opt(nullable(bool())),
	reading: opt(readingSchema),
	bookmarks: opt(arr(bookmarkSchema)),
	positions: opt(positionsSchema),
	organization: opt(organizationSchema),
	favorites: opt(arr(favoriteSchema)),
	shortcuts: nullable(arr(link, { max: limit })),
});
type Stored = Static<typeof schema>;
export type Settings = Required<Stored>;
export const initial: Settings = {
	appearance: defaults,
	folders: [],
	width: "normal",
	sidebar: true,
	showCommands: true,
	showColors: true,
	showDock: null,
	alignSessions: null,
	showChevrons: null,
	shortcuts: null,
	reading: defaultReading,
	bookmarks: [],
	positions: [],
	organization: native,
	favorites: [],
};
// null means the account has not opted in. A synced profile with default values is different.
export const profile = plugin("edikabe.tuning").preference<Stored | null>("profile", {
	version: 1,
	schema: nullable(schema),
	default: null,
});

// Only a valid, versioned null allows local mode. Loading, a stale declaration or invalid
// wire data must not expose the opt-in button or allow a fallback profile to be written.
export function decodeProfile(wire?: { version: number; value: unknown }): Settings | null | undefined {
	if (wire?.version !== profile.version) return undefined;
	if (wire.value === null) return null;
	const value = readPreferenceValue(profile, wire);
	if (!value) return undefined;
	// Normalize only on read. Loading a profile never writes it back to Pi.
	return {
		...value,
		reading: value.reading ?? defaultReading,
		bookmarks: value.bookmarks ?? [],
		positions: value.positions ?? [],
		organization: value.organization ?? native,
		favorites: value.favorites ?? [],
		alignSessions: value.alignSessions ?? null,
		showChevrons: value.showChevrons ?? null,
	};
}

// Wire snapshots are new objects and JSON key order is not meaningful. Array order is significant.
export function same(a: unknown, b: unknown): boolean {
	if (a === b) return true;
	if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b))
		return false;
	const keys = Object.keys(a);
	return (
		keys.length === Object.keys(b).length &&
		keys.every((key) => Object.hasOwn(b, key) && same(Reflect.get(a, key), Reflect.get(b, key)))
	);
}
