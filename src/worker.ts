import { arr, defineFacet, obj, oneOf, opt, str } from "@earendil-works/pi-roam/v1";
import { answered, defineTool, switchedTools, switchesTools } from "@earendil-works/pi-roam/v1/worker/harness";
import { colorResults, iconResults, themeResults } from "./assistant/catalog.ts";
import { problem, proposal } from "./assistant/proposal.ts";
import { kind, tool, verbs } from "./assistant/tools.ts";
import { categories } from "./palette-data.ts";

const query = opt(str({ max: 80 }));
const entries = arr(obj({ id: str(), en: str(), fr: str() }));
const themesTool = defineTool({
	name: tool("list_themes"),
	description:
		"List available themes with IDs and English/French labels. native restores Pi Roam. This never reads the current theme.",
	parameters: obj({}),
	structuredOutputSchema: obj({ themes: entries }),
	replay: "safe",
	execute: async () => answered({ themes: themeResults() }),
});
const colorsTool = defineTool({
	name: tool("list_colors"),
	description: "Folder and space color IDs with English and French labels. Optional query. Use plain to clear a tint.",
	parameters: obj({ query }),
	structuredOutputSchema: obj({ colors: entries }),
	replay: "safe",
	execute: async ({ query }) => answered({ colors: colorResults(query) }),
});
const iconsTool = defineTool({
	name: tool("list_icons"),
	description:
		"Find folder and space icon IDs by English/French keywords, emoji or group. Use tinted for line icons, an empty symbol to clear. Emoji keep their colors.",
	parameters: obj({ query, group: opt(oneOf(...categories)) }),
	structuredOutputSchema: obj({ icons: entries }),
	replay: "safe",
	execute: async ({ group, query }) => answered({ icons: iconResults(group, query) }),
});
const proposeTool = defineTool({
	name: tool("propose"),
	description:
		"Show a Tuning suggestion in this chat; never reads or applies preferences. Use only requested fields. folders: up to ten visible workspace IDs (Coding projects or edikabe.spaces.space) with color and/or symbol from the catalog. shortcuts replaces the dock with up to eight accessible app or thing IDs; [] clears, null restores suggestions. reset must be alone. Maximum 1024 JSON characters. Split larger proposals.",
	parameters: proposal,
	structuredOutputSchema: obj({
		status: oneOf("proposed", "empty", "exclusive", "symbol", "target", "duplicate", "large"),
	}),
	subject: (args) => (problem(args) ? {} : { ...args }),
	execute: async (args) => answered({ status: problem(args) ?? "proposed" }),
});
export default defineFacet((_host, self) => {
	switchedTools(self, kind, [themesTool, colorsTool, iconsTool, proposeTool]);
	switchesTools(self, kind, {
		description: "Tuning: suggest personal themes, typography, sidebar, folder and space icons, and shortcuts.",
		instructions:
			"Suggestions are visible to everyone in the conversation. Use only permitted project, space and resource IDs. Ask the person to review the card; never claim it was applied. No tool can read or write personal settings. Use a single proposal where possible. If status is not proposed, correct the input.",
		names: verbs,
		seed: "Tuning",
	});
});
