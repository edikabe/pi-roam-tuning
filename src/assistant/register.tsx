import type { FacetSelf } from "@earendil-works/pi-roam/v1";
import { CheckRow, SettingsIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { switchesPage } from "@earendil-works/pi-roam/v1/web/harness";
import { type ItemCall, toolCard } from "@earendil-works/pi-roam/v1/web/transcript";
import { words } from "./messages.ts";
import { replay } from "./replay.ts";
import { Review } from "./review.tsx";
import { kind, tool, verbs } from "./tools.ts";
export function registerAssistant(self: FacetSelf) {
	switchesPage(self, kind, {
		makeRow: CheckRow,
		title: words.message("title"),
		icon: SettingsIcon,
		switches: verbs,
		note: words.message("note"),
		hiddenLine: words.message("hidden"),
		labels: {
			list_icons: { label: words.message("list_icons") },
			list_themes: { label: words.message("list_themes") },
			list_colors: { label: words.message("list_colors") },
			propose: { label: words.message("propose") },
		},
	});
	toolCard(self, tool("propose"), {
		describe: () => ({ kind: "tool", verb: words.message("proposed") }),
		standalone: true,
		item: Suggestion,
	});
}
function Suggestion({ call }: { call: ItemCall }) {
	const { t } = useMessages(words);
	if (call.status === "running" || call.status === "pending" || call.status === "parked") return null;
	const data = replay(call);
	if (!data) return <p>{t("invalid")}</p>;
	return <Review key={JSON.stringify(data)} proposal={data} />;
}
