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
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { useDrawingApp, useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect, useState } from "react";
import styles from "./sidebar.module.css";

// Optional: do not make disabling Coding depend on disabling Tuning first.
export const CodingApp = "pi.coding.app";
const PluginsApp = "pi.chrome.plugins";

// A page hold has its own error boundary. Never take over PageView, the title bar or link handling.
export function PluginsSidebar() {
	const me = useMe();
	const narrow = useNarrowViewport();
	const app = useDrawingApp();
	if (app !== PluginsApp || narrow || me?.kind !== "person" || !me.owner) return null;
	return <PluginsDock />;
}

function PluginsDock() {
	const route = useRoute();
	const coding = useRegistry(Apps)?.byId.get(CodingApp)?.value;
	const [host, setHost] = useState<HTMLElement | null>(null);
	useLayoutEffect(() => {
		setHost(route.kind === "home" && route.app?.app === PluginsApp ? pluginScroller() : null);
	}, [route]);
	if (!host || !coding?.route || route.kind !== "home" || route.app?.app !== PluginsApp) return null;
	return createPortal(
		<div data-tuning-sidebar="" className={styles.dock}>
			<CommandScope>
				<Rail app={coding} />
			</CommandScope>
		</div>,
		host,
	);
}

// Pi 1.12 places Plugins in a box-less command scope directly inside the frame's scroller.
// A missing landmark leaves the entire app alone. Never move or reparent Pi's own nodes.
function pluginScroller() {
	if (!CSS.supports("selector(:has(*))")) return null;
	const scope = document.querySelector("[data-chrome-plugins-app]")?.parentElement;
	const main = scope?.parentElement;
	if (!scope || !main?.matches('[data-frame="app"] > main[data-command-scope="main"]')) return null;
	if (getComputedStyle(scope).display !== "contents" || getComputedStyle(main).display !== "flex") return null;
	return main;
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
