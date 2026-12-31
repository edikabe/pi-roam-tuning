import { ChevronRightIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import styles from "./browser.module.css";

export function CategoryBack({ place, onClick }: { place: "header" | "footer" | "results"; onClick: () => void }) {
	const { t } = useMessages(messages);
	const label = t("allCards");
	const compact = place === "header";
	return (
		<button
			type="button"
			className={styles.back}
			aria-label={label}
			title={compact ? label : undefined}
			data-finder-back={compact ? "" : undefined}
			data-finder-bottom={place === "footer" ? "" : undefined}
			onClick={onClick}
		>
			<span aria-hidden="true">
				<ChevronRightIcon />
			</span>
			{compact ? null : label}
		</button>
	);
}
