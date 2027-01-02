import { IconButton } from "@earendil-works/elanor-react";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { useMe, useNarrowViewport, usePageSlot, usePageView } from "@earendil-works/pi-roam/v1/web";
import { TitleBarItem } from "@earendil-works/pi-roam/v1/web/chrome";
import { suggested, useAppShortcuts } from "./apps.ts";
import { useShown } from "./assistant/overlay.ts";
import { bannerSelection } from "./banner-apps.ts";
import { bannerApps } from "./rail/pin.ts";
import { useRailToggle } from "./settings.ts";
import { useSetting } from "./sync/connection.ts";

export function BannerApps() {
	const [enabled] = usePageSlot(bannerApps);
	const [dock] = useRailToggle("showDock", true);
	const narrow = useNarrowViewport();
	return enabled && dock && !narrow ? <Items /> : null;
}
function Items() {
	const me = useMe();
	const page = usePageView();
	const session =
		page.kind === "app" &&
		page.app.id === CodingApp &&
		page.focus?.kind === "workspace" &&
		page.path.at(-1)?.kind === SessionWorkspace.name;
	const apps = useAppShortcuts();
	const pins =
		useShown("shortcuts", useSetting("shortcuts")[0]) ?? suggested.map((id) => ({ type: "app" as const, id }));
	return (
		<>
			{bannerSelection(pins, apps, session, me?.kind === "person" && me.owner).map(({ pin, Icon, title, open }) => (
				<TitleBarItem key={pin.id} id={`edikabe.tuning.dock.${pin.id}`}>
					<IconButton
						data-tuning-banner={pin.id}
						title={title}
						aria-label={title}
						hierarchy="tertiary"
						density="compact"
						onClick={open}
					>
						<Icon />
					</IconButton>
				</TitleBarItem>
			))}
		</>
	);
}
