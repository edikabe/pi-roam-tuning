import { arr, oneOf } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

const ids = [
	"activity",
	"folders",
	"organization",
	"alignment",
	"apps", // Retain the former group ID so existing local expansion lists still load.
	"themes",
	"colors",
	"shape",
	"docs",
	"chat",
	"rail",
	"layout",
	"reading",
] as const;
export type Fold = (typeof ids)[number];
// Only UI state, not part of the synced profile or the Assistant contract.
export const openFolds = tuning.pageSlot<Fold[]>("settings-groups", {
	initial: [],
	stored: { version: 1, schema: arr(oneOf(...ids), { max: ids.length }) },
});
export function updateFolds(current: readonly Fold[], targets: readonly Fold[], open: boolean): Fold[] {
	return ids.filter((id) => (targets.includes(id) ? open : current.includes(id)));
}
