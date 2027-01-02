import { useMessages, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { words } from "../assistant/messages.ts";
import { type Capabilities, controlName } from "../assistant/policy.ts";
import { messages } from "../messages.ts";
import type { Tab } from "../navigation.ts";
import { groupMessages } from "../organization/messages.ts";
import { hasPulse } from "../rail/pulse.ts";
import { readingLabels } from "../reading/labels.ts";
import { syncMessages } from "../sync/messages.ts";
import type { Entry, Goal } from "./catalog.ts";
export function useEntries(caps: Capabilities, available: Tab[]) {
	const { t } = useMessages(messages),
		{ t: r } = useMessages(readingLabels),
		{ t: g } = useMessages(groupMessages),
		{ t: a } = useMessages(words),
		{ t: s } = useMessages(syncMessages);
	const pulse = hasPulse(useRegistry(CodingRailSections));
	const entries: Entry[] = [];
	function section(tab: Tab) {
		return (goal: Goal, label: string, target: string, terms?: string, requires?: string, fallback?: string) => {
			if (available.includes(tab)) entries.push({ tab, goal, label, target, terms, requires, fallback });
		};
	}
	const look = section("appearance"),
		font = section("typography"),
		chat = section("conversations"),
		rail = section("sidebar"),
		links = section("dock"),
		terminal = section("tweaks");
	look("styleGoal", t("theme"), "[data-tuning-collection]");
	look("styleGoal", t("accent"), "[data-swatch]");
	look("styleGoal", t("corners"), "[data-corner]");
	look("styleGoal", t("reduceMotion"), "[data-tuning-motion]");
	font("readGoal", t("fontDocs"), "[data-tuning-font=docs]", t("docsHint"));
	if (caps.coding) {
		font("readGoal", t("fontChat"), "[data-tuning-font=chat]");
		font("readGoal", t("fontRail"), "[data-tuning-font=rail]");
	}
	chat("readGoal", t("chat"), "[data-width-option]");
	chat("readGoal", t("distinguish"), "[data-tuning-highlight=conversations]");
	chat("resumeGoal", r("outline"), "[data-tuning-reading-index]");
	chat(
		"resumeGoal",
		r("marks"),
		"[data-tuning-reading-marks]",
		t("markTerms"),
		r("outline"),
		"[data-tuning-reading-index]",
	);
	for (const key of ["resume", "breadcrumbs", "times", "zen"] as const)
		chat(key === "zen" ? "readGoal" : "resumeGoal", r(key), `[data-tuning-reading-${key}]`);
	rail("unreadGoal", t("treeActivity"), "[data-tuning-tree-activity]", t("activityGroup"));
	rail("sortGoal", t("pinActions"), "[data-tuning-pin-actions]");
	rail("sortGoal", t("pinDock"), "[data-tuning-pin-dock]");
	if (pulse) rail("unreadGoal", t("pulseStyle"), "[data-tuning-pulse]", t("badgeTerms"));
	rail("unreadGoal", t("manualUnread"), "[data-tuning-manual-unread]", `${t("markUnread")} ${t("unreadGoal")}`);
	if (caps.rootVisible) rail("sortGoal", t("placeStyles"), "[data-tuning-folders]", t("folderTerms"));
	rail("sortGoal", g("grouped"), "[data-tuning-mode=grouped]");
	rail("resumeGoal", t("highlight"), "[data-tuning-highlight=sidebar]");
	if (caps.owner) rail("toolsGoal", t("label"), "[data-tuning-setting=plugins-sidebar]");
	rail("sortGoal", t("showChevrons"), "[data-tuning-chevrons]");
	rail("sortGoal", t("hideLocks"), "[data-tuning-locks]");
	rail("sortGoal", t("alignSessions"), "[data-tuning-align]");
	for (const key of [
		"recent",
		"favorites",
		"counts",
		"indent",
		"compact",
		"remember",
		"hideEmpty",
		"insetFolders",
		"foldResources",
		"bubbles",
	] as const) {
		const option = key === "recent" || key === "favorites";
		rail(
			"sortGoal",
			g(key),
			`[data-tuning-${option ? "option" : "layout"}=${key}]`,
			undefined,
			key === "bubbles" ? `${g("grouped")} · ${t("alignSessions")}` : g("grouped"),
			"[data-tuning-mode=grouped]",
		);
	}
	if (caps.rootVisible) {
		links("toolsGoal", t("dock"), "[data-tuning-show-dock]");
		links("toolsGoal", t("bannerApps"), "[data-tuning-banner-apps]");
	}
	if (caps.owner) links("toolsGoal", t("commandMenu"), "[data-tuning-commands]", t("showCommands"));
	terminal("toolsGoal", t("linkMenu"), "[data-tuning-link-menu]", t("linkTerms"));
	terminal("toolsGoal", t("preferHandlers"), "[data-tuning-prefer-handlers]", t("preferHint"));
	terminal(
		"toolsGoal",
		t("showActions"),
		"[data-tuning-show-actions]",
		t("actionsHint"),
		t("linkMenu"),
		"[data-tuning-link-menu]",
	);
	terminal("toolsGoal", t("autoTerminal"), "[data-tuning-auto-terminal]");
	terminal("toolsGoal", t("terminalTabs"), "[data-tuning-terminal-tabs]");
	terminal(
		"toolsGoal",
		t("hideSingle"),
		"[data-tuning-hide-single]",
		undefined,
		t("terminalTabs"),
		"[data-tuning-terminal-tabs]",
	);
	for (const key of ["style", "projects", "layout", "links", "restore"] as const) {
		const label = controlName(key, caps);
		if (label) section("assistant")("agentGoal", a(label), `[data-tuning-allow=${key}]`);
	}
	section("sync")("syncGoal", s("title"), "[data-tuning-section=sync]", s("start"));
	return entries;
}
