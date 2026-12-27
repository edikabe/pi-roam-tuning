import {
	AutoAwesomeIcon,
	CheckIcon,
	ForumIcon,
	RowList,
	SwitchRow,
	useMessages,
	usePageSlot,
	VisibilityIcon,
} from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { paletteMessages } from "../palette.ts";
import panel from "../panel.module.css";
import styles from "./editor.module.css";
import { accents, appearance, choice, corners, fonts, sizes, type TextArea, textAreas, themes } from "./options.ts";
import page from "./page.module.css";
import { Preview } from "./preview.tsx";

export function AppearanceEditor() {
	const { t } = useMessages(messages);
	const { t: color } = useMessages(paletteMessages);
	const [look, set] = usePageSlot(appearance);
	return (
		<>
			<section>
				<h3>{t("theme")}</h3>
				<fieldset className={styles.themes} aria-label={t("theme")}>
					{themes.map((theme) => (
						<button
							type="button"
							className={page.tile}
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
						</button>
					))}
				</fieldset>
				<p className={panel.hint}>{t("themeHint")}</p>
			</section>
			<section>
				<h3>
					{t("accent")}
					<span className={panel.hint}>{look.accent === "auto" ? t("auto") : color(look.accent)}</span>
				</h3>
				<fieldset className={styles.accents} aria-label={t("accent")}>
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
									{accent === "auto" ? <AutoAwesomeIcon /> : look.accent === accent ? <CheckIcon /> : null}
								</span>
							</button>
						);
					})}
				</fieldset>
			</section>
			<section>
				<h3>{t("corners")}</h3>
				<fieldset className={styles.corners} aria-label={t("corners")}>
					{corners.map((value) => (
						<button
							type="button"
							data-corner={value}
							key={value}
							aria-pressed={look.corners === value}
							onClick={() => set((prev) => ({ ...prev, corners: value }))}
						>
							<i aria-hidden="true" />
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
	);
}

function TypeEditor({ area }: { area: TextArea }) {
	const { t } = useMessages(messages);
	const [look, set] = usePageSlot(appearance);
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
	return (
		<>
			{textAreas.map((area) => (coding || area === "docs" ? <TypeEditor key={area} area={area} /> : null))}
			{coding ? <Preview /> : null}
		</>
	);
}

export function Highlight({ area }: { area: "sidebar" | "conversations" }) {
	const { t } = useMessages(messages);
	const [look, set] = usePageSlot(appearance);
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
