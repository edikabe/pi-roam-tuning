import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	Apps,
	homePath,
	navigate,
	useLinkHref,
	useLinks,
	useMe,
	useMessageText,
	usePageView,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { PluginsApp } from "@earendil-works/pi-roam/v1/web/chrome";
import { SessionParts } from "@earendil-works/pi-roam/v1/web/transcript";

// Only these apps also expose a session pane without parameters. The pane must still be registered.
const panes = new Map([
	["edikabe.tasks.app", "edikabe.tasks.pane"],
	["edikabe.agents-activity.app", "edikabe.agents-activity.pane"],
]);
export const suggested = [...panes.keys(), PluginsApp];

export function useAppShortcuts() {
	const me = useMe();
	const apps = useRegistry(Apps);
	const parts = useRegistry(SessionParts);
	const page = usePageView();
	const text = useMessageText();
	const href = useLinkHref();
	const links = useLinks();
	const inSession =
		page.kind === "app" &&
		page.app.id === CodingApp &&
		page.path.at(-1)?.kind === SessionWorkspace.name &&
		page.focus?.kind === "workspace"
			? page.focus
			: undefined;
	const available = [];
	for (const { value: app } of apps?.byId.values() ?? []) {
		if (app.id === PluginsApp ? me?.kind !== "person" || !me.owner : !app.listed) continue;
		const part = panes.get(app.id);
		const side =
			inSession && part && parts?.some((p) => p.slot === "side" && p.part === part)
				? ({ kind: "app", app: CodingApp, piece: ["~side", part] } as const)
				: undefined;
		const path = homePath([], app.id);
		available.push({
			pin: { type: "app" as const, id: app.id },
			title: text(app.title),
			Icon: app.icon,
			href: side && inSession ? links.href(inSession, side) : href(path),
			open: () => (side && inSession ? links.open(inSession, side) : navigate(path)),
		});
	}
	return available;
}
