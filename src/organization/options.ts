import {
	arr,
	bool,
	int,
	lit,
	obj,
	oneOf,
	opt,
	type Static,
	ThingId,
	union,
	WorkspaceId,
} from "@earendil-works/pi-roam/v1";

export const sections = ["favorites", "recent", "sessions", "projects", "spaces", "resources"] as const;
export type Section = (typeof sections)[number];
const list = arr(oneOf(...sections), { max: sections.length });
export const indentation = { min: 8, max: 32, initial: 16 } as const;
export const organizationSchema = obj({
	grouped: bool(),
	order: list,
	hidden: list,
	counts: bool(),
	bubbles: opt(bool()),
	insetFolders: opt(bool()),
	foldResources: opt(bool()),
	indent: opt(int({ min: indentation.min, max: indentation.max })),
	hideEmpty: bool(),
	remember: bool(),
	compact: bool(),
});
export type Organization = Static<typeof organizationSchema>;
export const native: Organization = {
	grouped: false,
	order: [...sections],
	hidden: ["recent"],
	counts: true,
	bubbles: true,
	insetFolders: true,
	foldResources: true,
	indent: indentation.initial,
	hideEmpty: true,
	remember: true,
	compact: false,
};
// This option is absent in earlier v1 profiles. Never infer a saved decision
// from the default, which may change independently on another device.
export function foldResourcesByDefault(options: Organization) {
	return options.grouped && options.foldResources !== false;
}
// Only depth uses this distance; the emoji column always keeps Pi's icon width and gap.
export function indentPixels(options: Organization) {
	return options.indent ?? indentation.initial;
}
// Older grouped layouts have no explicit choice. An unaligned title has no icon gutter.
export function showBubbles(options: Organization, aligned: boolean) {
	return options.grouped && aligned && options.bubbles !== false;
}
// A duplicate or missing key in a stored order must not lose a section.
export function ordered(order: readonly Section[]) {
	return [...new Set([...order, ...sections])];
}
export function move(order: Section[], from: Section, to: Section) {
	const result = ordered(order);
	const index = result.indexOf(to);
	result.splice(result.indexOf(from), 1);
	result.splice(index, 0, from);
	return result;
}
export function toggle<T>(values: readonly T[], item: T) {
	return values.includes(item) ? values.filter((v) => v !== item) : [...new Set([...values, item])];
}
export const favoriteSchema = union([
	obj({ type: lit("workspace"), id: WorkspaceId }),
	obj({ type: lit("thing"), id: ThingId }),
]);
export type Favorite = Static<typeof favoriteSchema>;
export function matches(a: Favorite, b: Favorite) {
	return a.type === b.type && a.id === b.id;
}
export function changeFavorite(list: Favorite[], item: Favorite, add: boolean) {
	const others = list.filter((v) => !matches(v, item));
	return add ? (others.length === list.length ? [...list, item] : list) : others;
}
export function visit(ids: WorkspaceId[], id: WorkspaceId) {
	return ids[0] === id ? ids : [id, ...ids.filter((v) => v !== id)].slice(0, 5);
}
