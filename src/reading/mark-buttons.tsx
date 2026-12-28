import { createPortal, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useState } from "react";
import styles from "./mark-buttons.module.css";
import { type MarkTarget, markTargets } from "./mark-targets.ts";
import { navigationLabels } from "./messages.ts";

type Props = {
	list: HTMLElement;
	saved: ReadonlySet<number>;
	toggle: (id: MarkTarget["id"], kind: MarkTarget["kind"], add: boolean) => void;
	disabled: boolean;
};

// As in Pi's Copy/Quote actions: leave the draft focused on pointer press,
// including the mouse event iOS synthesizes after a tap. Keys still work.
function keepFocus(event: { preventDefault(): void }) {
	event.preventDefault();
}

export function MarkButtons({ list, saved, toggle, disabled }: Props) {
	const { t } = useMessages(navigationLabels);
	const [targets, set] = useState<MarkTarget[]>([]);
	useLayoutEffect(() => {
		const observer = new MutationObserver(scan);
		function scan() {
			observer.disconnect();
			observer.observe(list, { childList: true });
			// Pi can commit a streaming answer in place, then reveal its footer later.
			// Watch only those boundaries, never the Markdown, tokens or portal hosts.
			for (const row of list.children) {
				const article = row.lastElementChild;
				if (row.getAttribute("data-row-key")?.startsWith("a:"))
					observer.observe(row, { childList: true, attributeFilter: ["data-scroll-anchor"] });
				if (!article?.hasAttribute("data-transcript-answer")) continue;
				observer.observe(article, {
					attributeFilter: ["data-transcript-answer"],
					childList: article.getAttribute("data-transcript-answer") === "final",
				});
			}
			set(markTargets(list.children));
		}
		scan();
		return () => observer.disconnect();
	}, [list]);
	return targets.map(({ id, kind, host }) => {
		const pressed = saved.has(id);
		const label = pressed ? t("removeMark") : t("addMark");
		return createPortal(
			<button
				type="button"
				className={styles.mark}
				data-tuning-mark={kind}
				aria-pressed={pressed}
				aria-label={label}
				title={label}
				aria-disabled={disabled}
				onPointerDown={keepFocus}
				onMouseDown={keepFocus}
				onClick={() => {
					if (!disabled) toggle(id, kind, !pressed);
				}}
			>
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinejoin="round"
					fill={pressed ? "currentColor" : "none"}
				>
					<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 17l-6.5 4Z" />
				</svg>
			</button>,
			host,
			id,
		);
	});
}
