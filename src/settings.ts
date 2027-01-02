import { slotOf, useHost, useMe } from "@earendil-works/pi-roam/v1/web";
import { preview, useShown } from "./assistant/overlay.ts";
import { policy } from "./assistant/policy.ts";
import { linkMenu, preferHandlers, showActions } from "./links/settings.ts";
import { collapsed, recent } from "./organization/device.ts";
import { hideLocks } from "./rail/locks.ts";
import { bannerApps, pinActions, pinDock } from "./rail/pin.ts";
import { pulseBadges } from "./rail/pulse.ts";
import { manualUnread, treeActivity, unreadIds } from "./rail/unread.ts";
import { stableReading } from "./reading/stable.ts";
import { useAccount, useSetting } from "./sync/connection.ts";
import { useLocalHandles } from "./sync/local.ts";
import { initial } from "./sync/profile.ts";
import { autoTerminal, hideSingle, terminalTabs } from "./terminal.ts";

export { type FolderStyle, limit, type Pin, updateFolder, widths } from "./preferences.ts";
export { folders, shortcuts, sidebar, width } from "./sync/local.ts";

export function useRailToggle(key: "showDock" | "showChevrons" | "alignSessions", live = false) {
	const me = useMe();
	const [stored, set] = useSetting(key);
	const shown = useShown(key, stored);
	const choice = live ? shown : stored;
	return [choice ?? (me?.kind === "person" && me.owner), set] as const;
}

export function useReset() {
	const host = useHost();
	const handles = useLocalHandles();
	const { profile, store } = useAccount();
	return async () => {
		const now = store.read();
		if (now.status !== "ready" || now.saving || !!now.profile !== !!profile) return;
		if (profile && !(await store.replace(profile, initial))) return;
		slotOf(host, stableReading).remove();
		slotOf(host, collapsed).remove();
		slotOf(host, recent).remove();
		slotOf(host, pinActions).remove();
		slotOf(host, pinDock).remove();
		slotOf(host, bannerApps).remove();
		slotOf(host, hideLocks).remove();
		slotOf(host, manualUnread).remove();
		slotOf(host, treeActivity).remove();
		slotOf(host, pulseBadges).remove();
		slotOf(host, unreadIds).remove();
		for (const slot of [linkMenu, preferHandlers, showActions]) slotOf(host, slot).remove();
		slotOf(host, autoTerminal).remove();
		slotOf(host, terminalTabs).remove();
		slotOf(host, hideSingle).remove();
		slotOf(host, preview).remove();
		slotOf(host, policy).remove();
		if (!profile) for (const handle of Object.values(handles)) handle.remove();
	};
}
