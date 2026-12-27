import { lit, obj, oneOf, type Static, ThingId, union, ViewId, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { colors, symbols } from "./palette-data.ts";
export const widths = ["compact", "normal", "wide", "full"] as const;
export const folderStyle = obj({ workspace: WorkspaceId, color: oneOf(...colors), symbol: oneOf(...symbols) });
export type FolderStyle = Static<typeof folderStyle>;
export function hasFolderStyle(style?: FolderStyle): boolean {
	return !!style && (style.color !== "plain" || style.symbol !== "");
}
export function updateFolder(all: FolderStyle[], style: FolderStyle) {
	const others = all.filter((s) => s.workspace !== style.workspace);
	return hasFolderStyle(style) ? [...others, style] : others;
}

export const limit = 8;
export const link = union([obj({ type: lit("app"), id: ViewId }), obj({ type: lit("thing"), id: ThingId })]);
export type Pin = Static<typeof link>;
