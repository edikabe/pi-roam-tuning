import { bool } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

export const hideLocks = tuning.pageSlot<boolean>("hide-conversation-locks", {
	initial: false,
	stored: { version: 1, schema: bool() },
});
