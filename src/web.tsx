import { contribute, defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Apps,
	type Command,
	Components,
	command,
	PiSettings,
	PluginTexts,
	pageHold,
	useNarrowViewport,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import {
	CodingRailActions,
	CodingRailRows,
	CodingRailSections,
	type RailAction,
} from "@earendil-works/pi-roam/v1/web/coding";
import { Commands } from "@earendil-works/pi-roam/v1/web/kit";
import { preferenceSection } from "@earendil-works/pi-roam/v1/web/preferences";
import { AppearanceMarker } from "./appearance/marker.tsx";
import { words } from "./assistant/messages.ts";
import { useShown } from "./assistant/overlay.ts";
import { registerAssistant } from "./assistant/register.tsx";
import { BannerApps } from "./banner.tsx";
import { PluginCommands } from "./commands.tsx";
import { DockSection } from "./dock.tsx";
import { folderActions, folderRows } from "./folders.tsx";
import { LinkWatcher } from "./links/menu.tsx";
import { messages } from "./messages.ts";
import { groupMessages } from "./organization/messages.ts";
import { Organization } from "./organization/register.tsx";
import { paletteMessages } from "./palette.ts";
import { Panel, SidebarSetting } from "./panel.tsx";
import { section, tuning } from "./plugin.ts";
import { branchMenus } from "./rail/branches.ts";
import { collapseAll } from "./rail/collapse.ts";
import { RailLayout } from "./rail/layout.tsx";
import { readingLabels } from "./reading/labels.ts";
import { navigationLabels } from "./reading/messages.ts";
import { pathLabels } from "./reading/path-labels.ts";
import { ReadingView } from "./reading/register.tsx";
import { AppSidebar } from "./sidebar.tsx";
import { ProfileConnection, useSetting } from "./sync/connection.ts";
import { syncMessages } from "./sync/messages.ts";
import { TerminalWatcher } from "./terminal-view.tsx";
import { type ViewEntry, viewSlots } from "./views.ts";
import { WidthMarker } from "./width.tsx";

function TuningIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="1em"
			height="1em"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
		>
			<path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8" />
			<circle cx="8.5" cy="6" r="2.3" />
			<circle cx="15.5" cy="12" r="2.3" />
			<circle cx="10.5" cy="18" r="2.3" />
		</svg>
	);
}

function GlobalShortcut() {
	const apps = useRegistry(Apps);
	const narrow = useNarrowViewport();
	return narrow || !apps?.byId.has(CodingApp) ? null : <SidebarSetting global />;
}

function Tuning() {
	const on = useShown("sidebar", useSetting("sidebar")[0]);
	return on ? <AppSidebar /> : null;
}

export default defineFacet((host, self) => {
	self.contribute(Translations, [
		...messages.translations,
		...paletteMessages.translations,
		...words.translations,
		...syncMessages.translations,
		...groupMessages.translations,
		...readingLabels.translations,
		...navigationLabels.translations,
		...pathLabels.translations,
	]);
	registerAssistant(self);
	command(self, collapseAll);
	self.contribute(PluginTexts, [
		{
			locale: "fr",
			plugins: {
				"edikabe.tuning": {
					description:
						"Personnalise Pi Roam, prévisualise les propositions dans la discussion et synchronise tes réglages entre appareils.",
				},
			},
		},
	]);
	self.contribute(PiSettings, [
		{ slot: "this-pi", order: 12, part: tuning.id("plugins-sidebar"), component: GlobalShortcut },
	]);
	preferenceSection(self, { name: section, title: messages.message("title"), icon: TuningIcon, component: Panel });
	self.contribute(CodingRailRows, folderRows);
	const branches = branchMenus();
	self.contribute(CodingRailActions, [...branches.actions, ...folderActions]);
	self.contribute(CodingRailSections, [
		{
			slot: "header",
			part: tuning.id("layout"),
			order: 95,
			component: ({ model }) => <RailLayout model={model} bind={branches.bind} />,
		},
		{ slot: "header", part: tuning.id("dock-header"), order: 1000, component: () => <DockSection header /> },
		{ slot: "body", part: tuning.id("dock"), order: 5, component: () => <DockSection /> },
	]);
	// Group the holds under one provider so Pi can key them by plugin and position.
	contribute(host, tuning.id("page"), (live) => {
		const declarations = live.writable<readonly Command[]>([]);
		live.contribute(Commands, declarations);
		pageHold(live, ProfileConnection);
		const views = live.writable<readonly ViewEntry[]>([]);
		const actions = live.writable<readonly RailAction[]>([]);
		const slots = viewSlots(views);
		live.contribute(Components, views);
		pageHold(live, () => <ReadingView views={slots.transcript} />);
		live.contribute(CodingRailActions, actions);
		pageHold(live, () => <Organization views={slots.rail} actions={actions} />);
		pageHold(live, Tuning);
		pageHold(live, BannerApps);
		pageHold(live, TerminalWatcher);
		pageHold(live, LinkWatcher);
		pageHold(live, WidthMarker);
		pageHold(live, AppearanceMarker);
		pageHold(live, () => <PluginCommands declarations={declarations} />);
	});
});
