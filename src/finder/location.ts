import { oneOf } from "@earendil-works/pi-roam/v1";
import { type Tab, tabs } from "../navigation.ts";
import { tuning } from "../plugin.ts";

// A device-local navigation hint only. Never persist search terms or project links.
export const lastSection = tuning.pageSlot<Tab | "home">("last-section", {
	initial: "home",
	stored: { version: 1, schema: oneOf("home", ...tabs) },
});
export function remembered(available: readonly Tab[], last: string) {
	return available.find((tab) => tab === last);
}
