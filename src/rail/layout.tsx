import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { useLayoutEffect, useRef, useState } from "react";
import { useRailToggle } from "../settings.ts";
import { BranchMenu } from "./branch-menu.tsx";
import type { BindRail } from "./branches.ts";
import { watchLabels } from "./labels.ts";
import styles from "./layout.module.css";
import { railMode } from "./mode.ts";

// A hidden header contribution scopes the layout and its lifetime to this rail. Never
// replace RailRowView: Pi owns navigation, native tooltips, folds, marks and menus.
export function RailLayout({ model, bind }: { model: RailModel; bind: BindRail }) {
	const ref = useRef<HTMLSpanElement>(null);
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
				data-tuning-arrows={arrows}
			/>
			<BranchMenu marker={ref} model={model} bind={bind} />
		</>
	);
}
