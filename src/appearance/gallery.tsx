import { CheckIcon, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { useId, useState } from "react";
import { messages } from "../messages.ts";
import panel from "../panel.module.css";
import editor from "./editor.module.css";
import styles from "./gallery.module.css";
import { appearance } from "./options.ts";
import palette from "./themes.module.css";
import { gallery, themeCollection } from "./themes.ts";

export function ThemeGallery() {
	const { t, locale } = useMessages(messages);
	const [look, set] = usePageSlot(appearance);
	const [filter, browse] = useState<string>();
	const group = themeCollection(look.theme, filter);
	const hint = useId();
	return (
		<section>
			<div className={styles.heading}>
				<h3>
					{t("theme")}
					<span className={panel.hint} data-tuning-current-theme="" aria-live="polite">
						{t(look.theme)}
					</span>
				</h3>
				<select
					data-tuning-collection=""
					aria-label={t("collection")}
					value={group.id}
					onChange={(event) => browse(event.target.value)}
				>
					{gallery.map(({ id, items }) => (
						<option key={id} value={id}>
							{t(id)} ({items.length.toLocaleString(locale)})
						</option>
					))}
				</select>
			</div>
			<fieldset className={`${editor.choices} ${styles.gallery}`} aria-label={t(group.id)} aria-describedby={hint}>
				{group.items.map((theme) => (
					<button
						type="button"
						className={palette.tile}
						key={theme}
						data-skin={theme}
						aria-pressed={look.theme === theme}
						onClick={() => set((prev) => ({ ...prev, theme }))}
					>
						<span className={styles.scene} aria-hidden="true">
							<i />
							<i />
							<i />
						</span>
						{t(theme)}
						{look.theme === theme ? (
							<span className={styles.selected} aria-hidden="true">
								<CheckIcon />
							</span>
						) : null}
					</button>
				))}
			</fieldset>
			<p id={hint} className={panel.hint}>
				{t(look.accent === "auto" ? "themeHint" : "fixedAccent")}
			</p>
		</section>
	);
}
