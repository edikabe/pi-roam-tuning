import {
	AutoAwesomeIcon,
	CheckIcon,
	ForumIcon,
	RowList,
	SwitchRow,
	useMessages,
	VisibilityIcon,
} from "@earendil-works/pi-roam/v1/web";
import { useId } from "react";
import { Groups } from "../finder/groups.tsx";
import { messages } from "../messages.ts";
import { paletteMessages } from "../palette.ts";
import panel from "../panel.module.css";
import { useSetting } from "../sync/connection.ts";
import styles from "./editor.module.css";
import { ThemeGallery } from "./gallery.tsx";
import { accents, choice, corners, fonts, sizes, type TextArea, textAreas } from "./options.ts";
import page from "./page.module.css";
import { Preview } from "./preview.tsx";

export function AppearanceEditor() {
	const { t } = useMessages(messages);
	const { t: color } = useMessages(paletteMessages);
	const cornerHint = useId();
	const [look, set] = useSetting("appearance");
	return (
		<Groups
			items={[
				{ id: "themes", title: t("theme"), hint: t("themeSummary"), body: <ThemeGallery /> },
				{
					id: "colors",
					title: t("accent"),
					hint: t("accentSummary"),
					body: (
						<section>
							<h3>
								{t("accent")}
								<span className={panel.hint}>{look.accent === "auto" ? t("auto") : color(look.accent)}</span>
							</h3>
							<fieldset className={`${styles.choices} ${styles.accents}`} aria-label={t("accent")}>
								{accents.map((accent) => {
									const label = accent === "auto" ? t("auto") : color(accent);
									return (
										<button
											type="button"
											className={page.chip}
											key={accent}
											data-swatch={accent}
											aria-label={label}
											title={label}
											aria-pressed={look.accent === accent}
											onClick={() => set((prev) => ({ ...prev, accent }))}
										>
											<span>
												{accent === "auto" ? (
													<AutoAwesomeIcon />
												) : look.accent === accent ? (
													<CheckIcon />
												) : null}
											</span>
										</button>
									);
								})}
							</fieldset>
						</section>
					),
				},
				{
					id: "shape",
					title: t("shapeGroup"),
					hint: t("shapeSummary"),
					body: (
						<>
							<section>
								<h3>{t("corners")}</h3>
								<p id={cornerHint} data-tuning-corner-hint="" className={panel.hint}>
									{t("cornerHint")}
								</p>
								<fieldset
									className={`${styles.choices} ${styles.corners}`}
									aria-label={t("corners")}
									aria-describedby={cornerHint}
								>
									{corners.map((value) => (
										<button
											type="button"
											className={page.cornerChoice}
											data-corner={value}
											key={value}
											aria-pressed={look.corners === value}
											onClick={() => set((prev) => ({ ...prev, corners: value }))}
										>
											<span aria-hidden="true" className={styles.buttonSample}>
												{t("sampleButton")}
											</span>
											{t(value)}
										</button>
									))}
								</fieldset>
							</section>
							<RowList>
								<SwitchRow
									data={{ "data-tuning-motion": "" }}
									Icon={AutoAwesomeIcon}
									label={t("reduceMotion")}
									description={t("motionHint")}
									checked={look.reduceMotion}
									onChange={(reduceMotion) => set((prev) => ({ ...prev, reduceMotion }))}
								/>
							</RowList>
						</>
					),
				},
			]}
		/>
	);
}

function TypeEditor({ area }: { area: TextArea }) {
	const { t } = useMessages(messages);
	const [look, set] = useSetting("appearance");
	const fontKey = `${area}Font` as const;
	const sizeKey = area === "chat" ? "chatSize" : "railSize";
	const name = t(area === "docs" ? "docsTitle" : area === "chat" ? "conversations" : "sidebar");
	return (
		<section>
			<h3>{name}</h3>
			<div className={styles.controls}>
				<label>
					{t("font")}
					<select
						data-tuning-font={area}
						aria-label={`${name} · ${t("font")}`}
						value={look[fontKey]}
						onChange={(event) => {
							const value = choice(fonts, event.target.value);
							if (value) set((prev) => ({ ...prev, [fontKey]: value }));
						}}
					>
						{fonts.map((font) => (
							<option key={font} value={font}>
								{t(font)}
							</option>
						))}
					</select>
				</label>
				{area !== "docs" ? (
					<label>
						{t("size")}
						<select
							data-tuning-size={area}
							aria-label={`${name} · ${t("size")}`}
							value={look[sizeKey]}
							onChange={(event) => {
								const value = choice(sizes, event.target.value);
								if (value) set((prev) => ({ ...prev, [sizeKey]: value }));
							}}
						>
							{sizes.map((size) => (
								<option key={size} value={size}>
									{t(size === "native" ? "plain" : size)}
								</option>
							))}
						</select>
					</label>
				) : null}
			</div>
			{area === "docs" ? (
				<>
					<p className={styles.sample} data-tuning-docs-preview="">
						{t("sampleDocs")} <code>README.md</code>
					</p>
					<p className={panel.hint}>{t("docsHint")}</p>
				</>
			) : null}
		</section>
	);
}
export function TypographyEditor({ coding }: { coding: boolean }) {
	const { t } = useMessages(messages);
	return (
		<Groups
			items={textAreas
				.filter((area) => coding || area === "docs")
				.map((area) => ({
					id: area,
					title: t(area === "docs" ? "docsTitle" : area === "chat" ? "conversations" : "sidebar"),
					hint: t(area === "docs" ? "docsHint" : "fontSummary"),
					body: (
						<>
							<TypeEditor area={area} />
							{area !== "docs" && <Preview only={area === "chat" ? "conversations" : "sidebar"} />}
						</>
					),
				}))}
		/>
	);
}

export function Highlight({ area }: { area: "sidebar" | "conversations" }) {
	const { t } = useMessages(messages);
	const [look, set] = useSetting("appearance");
	const rail = area === "sidebar";
	const key = rail ? "highlight" : "distinguish";
	return (
		<section>
			<RowList>
				<SwitchRow
					Icon={rail ? VisibilityIcon : ForumIcon}
					label={t(key)}
					description={t(rail ? "highlightHint" : "distinguishHint")}
					data={{ "data-tuning-highlight": area }}
					checked={look[key]}
					onChange={(enabled) => set((prev) => ({ ...prev, [key]: enabled }))}
				/>
			</RowList>
			<Preview only={area} />
		</section>
	);
}
