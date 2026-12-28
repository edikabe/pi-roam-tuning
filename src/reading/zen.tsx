import { ChevronRightIcon, createPortal, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useState } from "react";
import { navigationLabels } from "./messages.ts";
import styles from "./zen.module.css";

// Portals add only the disclosure. Pi owns the live line and all actions inside it.
// A token in a reply never changes the list of top-level rows.
export function Details({ list }: { list: HTMLElement }) {
	const [rows, set] = useState<HTMLElement[]>([]);
	useLayoutEffect(() => {
		const scan = () =>
			set(
				Array.from(
					list.querySelectorAll<HTMLElement>(
						':scope > :is([data-row-key^="act:"],[data-row-key^="th:"],[data-row-key^="s:"],[data-row-key^="c:"],[data-row-key^="n:"])',
					),
				),
			);
		scan();
		const observer = new MutationObserver(scan);
		observer.observe(list, { childList: true });
		return () => observer.disconnect();
	}, [list]);
	return rows.map((row) => <Disclosure key={row.dataset.rowKey} row={row} />);
}
function Disclosure({ row }: { row: HTMLElement }) {
	const { t } = useMessages(navigationLabels);
	const [expanded, set] = useState(false);
	return createPortal(
		<button
			type="button"
			className={styles.toggle}
			data-tuning-details=""
			aria-expanded={expanded}
			onClick={() => set(!expanded)}
		>
			<ChevronRightIcon />
			{t("details")}
		</button>,
		row,
	);
}
