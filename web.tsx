import { bool, defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
	Apps,
	DockToRightIcon,
	PiSettings,
	PluginTexts,
	pageHold,
	SwitchRow,
	useMessages,
	useNarrowViewport,
	usePageSlot,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { messages } from "./messages.ts";
import { tuning } from "./plugin.ts";
import { CodingApp, PluginsSidebar } from "./sidebar.tsx";

const enabled = tuning.pageSlot("plugins-sidebar", { initial: true, stored: { version: 1, schema: bool() } });

function SidebarSetting() {
	const { t } = useMessages(messages);
	const [checked, set] = usePageSlot(enabled);
	const apps = useRegistry(Apps);
	const narrow = useNarrowViewport();
	if (narrow || !apps?.byId.has(CodingApp)) return null;
	return (
		<SwitchRow
			Icon={DockToRightIcon}
			data={{ "data-tuning-setting": "plugins-sidebar" }}
			checked={checked}
			onChange={set}
			label={t("label")}
			description={t("hint")}
		/>
	);
}

function Tuning() {
	const [on] = usePageSlot(enabled);
	return on ? <PluginsSidebar /> : null;
}

export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);
	self.contribute(PluginTexts, [
		{
			locale: "fr",
			plugins: {
				"edikabe.tuning": { description: "Garde la barre latérale de Coding à côté de Plugins sur ordinateur." },
			},
		},
	]);
	self.contribute(PiSettings, [
		{ slot: "this-pi", order: 12, part: tuning.id("plugins-sidebar"), component: SidebarSetting },
	]);
	pageHold(self, Tuning);
});
