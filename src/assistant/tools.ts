import { agentTool, plugin } from "@earendil-works/pi-roam/v1";
import { toolSwitches } from "@earendil-works/pi-roam/v1/harness";
export const assistant = plugin("edikabe.tuning");
export const verbs = ["list_themes", "list_colors", "list_icons", "propose"] as const;
export const kind = assistant.thing("tools", toolSwitches(verbs, "Tuning"));
export const tool = (name: (typeof verbs)[number]) => agentTool(kind.name, name);

export const guidance = {
	description:
		"Tuning: suggest project and space icons (icônes de projet ou d’espace), folder colors, themes, typography, sidebar and shortcuts.",
	instructions: `For project, folder or space icons (e.g. “trouve une icône pour le projet”), target the requested workspace, not the conversation. Clarify ambiguous targets. Never rename or recreate anything for an icon. Search ${tool("list_icons")} by English/French keyword or emoji, then send the chosen catalog ID via ${tool("propose")}({folders:[{workspace,symbol}]}). If lookup or proposal is unavailable, suggest an icon in text only. Suggestions are visible to everyone in the conversation. Use only permitted project, space and resource IDs. Ask the person to review the card; never claim it was applied. No tool can read or write personal settings. Use a single proposal where possible. If status is not proposed, correct the input.`,
};
