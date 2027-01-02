import { bool } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

function option(name: string, initial: boolean) {
	return tuning.pageSlot<boolean>(name, { initial, stored: { version: 1, schema: bool() } });
}
export const linkMenu = option("link-menu", false);
export const preferHandlers = option("prefer-link-handlers", true);
export const showActions = option("show-link-actions", true);
