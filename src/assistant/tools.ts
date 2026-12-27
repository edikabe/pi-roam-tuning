import { agentTool, plugin } from "@earendil-works/pi-roam/v1";
import { toolSwitches } from "@earendil-works/pi-roam/v1/harness";
export const assistant = plugin("edikabe.tuning");
export const verbs = ["list_themes", "list_colors", "list_icons", "propose"] as const;
export const kind = assistant.thing("tools", toolSwitches(verbs, "Tuning"));
export const tool = (name: (typeof verbs)[number]) => agentTool(kind.name, name);
