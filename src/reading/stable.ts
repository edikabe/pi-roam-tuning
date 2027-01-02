import { bool } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";
export const stableReading = tuning.pageSlot<boolean>("stable-reading", {
	initial: false,
	stored: { version: 1, schema: bool() },
});
