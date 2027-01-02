import { useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { useLayoutEffect, useRef, useState } from "react";
import { messages } from "../messages.ts";
import { useRailToggle } from "../settings.ts";
import { BranchMenu } from "./branch-menu.tsx";
import type { BindRail } from "./branches.ts";
import { watchLabels } from "./labels.ts";
import styles from "./layout.module.css";
import { hideLocks } from "./locks.ts";
import { railMode } from "./mode.ts";
import { dockPlacement, pinActions, pinDock, watchPins } from "./pin.ts";
import { hasPulse } from "./pulse.ts";
import { PulseMarker } from "./pulse-view.tsx";
import { TreeActivity } from "./tree-activity.tsx";
import { manualUnread, unreadIds } from "./unread.ts";
import { watchUnread } from "./unread-labels.ts";

// A hidden header contribution scopes the layout and its lifetime to this rail. Never
// replace RailRowView: Pi owns navigation, native tooltips, folds, marks and menus.
export function RailLayout({ model, bind }: { model: RailModel; bind: BindRail }) {
	const ref = useRef<HTMLSpanElement>(null);
	const [actions] = usePageSlot(pinActions);
	const [pin] = usePageSlot(pinDock);
	const dockOnly = dockPlacement(actions, pin).sticky;
	useLayoutEffect(() => {
		if (ref.current && (actions || dockOnly)) return watchPins(ref.current, actions, dockOnly);
	}, [actions, dockOnly]);
	const [hidden] = usePageSlot(hideLocks);
	const [manual] = usePageSlot(manualUnread);
	const [ids] = usePageSlot(unreadIds);
	const label = useMessages(messages).t("unreadLabel");
	useLayoutEffect(() => {
		if (!manual || !ids.length) return;
		const tree = ref.current?.closest("[data-coding-rail]");
		if (tree) return watchUnread(tree, ids, label);
	}, [manual, ids, label]);
	const [showChevrons] = useRailToggle("showChevrons", true);
	const [alignSessions] = useRailToggle("alignSessions", true);
	const [query] = useState(() => matchMedia("(hover: hover)"));
	const [hover, setHover] = useState(query.matches);
	useLayoutEffect(() => {
		const update = () => setHover(query.matches);
		query.addEventListener("change", update);
		update();
		return () => query.removeEventListener("change", update);
	}, [query]);
	const { align, arrows } = railMode({ hover, alignSessions, showChevrons });
	useLayoutEffect(() => {
		const tree = ref.current?.closest("[data-coding-rail]")?.querySelector("[data-coding-browse]");
		if (align && tree && CSS.supports("selector(:has(*))")) return watchLabels(tree);
	}, [align]);
	return (
		<>
			<span
				hidden
				ref={ref}
				className={styles.marker}
				data-tuning-align-sessions={align || undefined}
				data-tuning-hide-locks={hidden || undefined}
				data-tuning-arrows={arrows}
			/>
			<TreeActivity root={model.root} marker={ref} />
			{hasPulse(model.sections) && <PulseMarker />}
			<BranchMenu marker={ref} model={model} bind={bind} />
		</>
	);
}
