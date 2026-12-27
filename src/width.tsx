import { useMessages, useNarrowViewport, ViewColumn2Icon } from "@earendil-works/pi-roam/v1/web";
import { useShown } from "./assistant/overlay.ts";
import { messages } from "./messages.ts";
import styles from "./panel.module.css";
import { widths } from "./settings.ts";
import { useSetting } from "./sync/connection.ts";

// A marker belongs solely to this page hold. Its removal also removes the width override.
export function WidthMarker() {
	const mode = useShown("width", useSetting("width")[0]);
	const narrow = useNarrowViewport();
	return narrow || mode === "normal" ? null : <span hidden className={styles.marker} data-tuning-width={mode} />;
}

export function WidthEditor() {
	const { t } = useMessages(messages);
	const [mode, set] = useSetting("width");
	return (
		<section>
			<h3>
				<ViewColumn2Icon />
				{t("chat")}
			</h3>
			<fieldset className={styles.widths} aria-label={t("chat")}>
				{widths.map((value) => (
					<button
						type="button"
						data-width-option={value}
						aria-pressed={mode === value}
						key={value}
						onClick={() => set(value)}
					>
						<span aria-hidden="true" className={styles.sample}>
							<i />
							<i />
							<i />
						</span>
						{t(value)}
					</button>
				))}
			</fieldset>
		</section>
	);
}
