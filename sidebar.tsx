import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Apps,
	CommandScope,
	createPortal,
	homePath,
	navigate,
	type RegisteredApp,
	useHostedRoute,
	useMe,
	useNarrowViewport,
	usePageView,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { PluginsApp } from "@earendil-works/pi-roam/v1/web/chrome";
import { type PageShown, useDrawnPage } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect, useState } from "react";
import styles from "./sidebar.module.css";

// A page hold has its own error boundary. Never take over PageView, the title bar or link handling.
export function AppSidebar() {
	const me = useMe();
	const narrow = useNarrowViewport();
	if (narrow || me?.kind !== "person" || !me.owner) return null;
	return <DesktopSidebar />;
}

function DesktopSidebar() {
	// Follow the same page as Chrome, including while the next address is loading. Keep the
	// same portal across applications: a different app need not reset the rail's scroll.
	const page = useDrawnPage(usePageView());
	const coding = useRegistry(Apps)?.byId.get(CodingApp)?.value;
	const [host, setHost] = useState<HTMLElement | null>(null);
	const eligible =
		page.kind === "target" || (page.kind === "app" && page.app.id !== CodingApp && page.app.chrome !== "app");
	useLayoutEffect(() => {
		setHost(eligible && coding?.route ? frameOf(page) : null);
	}, [page, eligible, coding]);
	if (!eligible || !host || !coding?.route) return null;
	return createPortal(
		<div data-tuning-sidebar="" className={styles.dock}>
			<CommandScope>
				<Rail app={coding} />
			</CommandScope>
		</div>,
		host,
	);
}

// A sibling of the native scroller, not a wrapper around it. No assumptions about the
// number or size of an app's children. Leave an unrecognized frame entirely alone.
function frameOf(page: Extract<PageShown, { kind: "app" | "target" }>) {
	if (!CSS.supports("selector(:has(*))")) return null;
	const main = document.querySelector(`[data-frame="${page.kind}"] > main[data-command-scope="main"]`);
	const frame = main?.parentElement;
	if (!main || !frame || getComputedStyle(main).display !== "flex") return null;
	if (frame.dataset.area === "main") {
		if (!frame.querySelector(":scope > header")) return null;
	} else if (frame.dataset.area !== "page" || page.kind !== "target") return null;
	if (page.kind === "app" && page.app.id === PluginsApp && !main.querySelector("[data-chrome-plugins-app]"))
		return null;
	return frame;
}

// Coding has no standalone rail export. A message without a session renders its inert empty state,
// not a second start composer. This piece is internal only; it never becomes a URL or reads a session.
const NO_PATH = [] as const;
const EMPTY_PIECE = ["~c", "1", "~entry", "1"] as const;

function Rail({ app }: { readonly app: RegisteredApp }) {
	const route = useHostedRoute(app.route, EMPTY_PIECE, (piece, how) => {
		if (how === "push") navigate(homePath(piece, app.id));
	});
	const { component: Coding } = app;
	const value = route.value;
	if (!value || typeof value !== "object" || !("kind" in value) || value.kind !== "message") return null;
	return <Coding root={null} path={NO_PATH} focus={null} route={route} />;
}
