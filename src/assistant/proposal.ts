import {
	arr,
	bool,
	checkValue,
	nullable,
	obj,
	oneOf,
	opt,
	type Static,
	str,
	WorkspaceId,
} from "@earendil-works/pi-roam/v1";
import { lookFields as look } from "../appearance/values.ts";
import { colors, symbols } from "../palette-data.ts";
import { limit, link, widths } from "../preferences.ts";

// Keep the agent schema small. Symbol IDs are checked against the shared palette below,
// including when the page reopens a saved call from an older plugin.
const project = obj({ workspace: WorkspaceId, color: opt(oneOf(...colors)), symbol: opt(str({ max: 64 })) });
export const proposal = obj({
	theme: opt(look.theme),
	accent: opt(look.accent),
	corners: opt(look.corners),
	reduceMotion: opt(look.reduceMotion),
	docsFont: opt(look.docsFont),
	chatFont: opt(look.chatFont),
	railFont: opt(look.railFont),
	chatSize: opt(look.chatSize),
	railSize: opt(look.railSize),
	highlight: opt(look.highlight),
	distinguish: opt(look.distinguish),
	width: opt(oneOf(...widths)),
	sidebar: opt(bool()),
	showCommands: opt(bool()),
	showColors: opt(bool()),
	showChevrons: opt(bool()),
	alignSessions: opt(bool()),
	showDock: opt(nullable(bool())),
	shortcuts: opt(nullable(arr(link, { max: limit }))),
	folders: opt(arr(project, { min: 1, max: 10 })),
	reset: opt(oneOf("appearance", "all")),
});
export type Proposal = Static<typeof proposal>;
const supported = new Set<string>(symbols);
// WorkspaceId and ThingId are branded strings. Never resolve URLs, paths or empty IDs from a card.
const identifier = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/;
export function problem(input: Proposal) {
	if (!Object.keys(input).length) return "empty";
	if (input.reset && Object.keys(input).length !== 1) return "exclusive";
	const folders = input.folders ?? [];
	if (folders.some((f) => (f.symbol === undefined ? f.color === undefined : !supported.has(f.symbol))))
		return "symbol";
	const pins = input.shortcuts ?? [];
	if (
		folders.some((f) => !identifier.test(f.workspace)) ||
		pins.some((p) => p.type === "thing" && !identifier.test(p.id))
	)
		return "target";
	if (
		new Set(folders.map((f) => f.workspace)).size !== folders.length ||
		new Set(pins.map((p) => `${p.type}:${p.id}`)).size !== pins.length
	)
		return "duplicate";
	// Pi retains at most 1024 characters of a nested tool subject in the transcript.
	if (JSON.stringify(input).length > 1024) return "large";
	return undefined;
}
export function validProposal(input: unknown): input is Proposal {
	return shaped(input) && !problem(input);
}
function shaped(value: unknown): value is Proposal {
	return checkValue(proposal, value) === undefined;
}
