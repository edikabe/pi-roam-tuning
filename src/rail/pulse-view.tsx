import { FolderIcon, RowList, SwitchRow, useMessages, usePageSlot, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { useLayoutEffect, useRef } from "react";
import { messages } from "../messages.ts";
import { colors, paletteMessages, tint } from "../palette.ts";
import panel from "../panel.module.css";
import styles from "./pulse.module.css";
import { badgeAttributes, hasPulse, positions, pulseBadges, shapes } from "./pulse.ts";

// One per rail. Only a predefined palette tint reaches CSS, never text from the page.
// Pulse owns each badge, its accessible label and its lifetime.
export function PulseMarker() {
	const [value] = usePageSlot(pulseBadges);
	const ref = useRef<HTMLSpanElement>(null);
	const color = value.enabled && tint(value.color)["--tuning-tint"];
	useLayoutEffect(() => {
		const rail = ref.current?.closest<HTMLElement>("[data-coding-rail]");
		if (!rail || !color) return;
		rail.style.setProperty("--tuning-pulse-color", color);
		return () => {
			rail.style.removeProperty("--tuning-pulse-color");
		};
	}, [color]);
	return value.enabled ? <span hidden ref={ref} className={styles.marker} {...badgeAttributes(value)} /> : null;
}

export function PulseOptions() {
	const sections = useRegistry(CodingRailSections);
	const [value, set] = usePageSlot(pulseBadges);
	const { t, locale } = useMessages(messages);
	const { t: colorName } = useMessages(paletteMessages);
	if (!hasPulse(sections)) return null;
	return (
		<section>
			<RowList>
				<SwitchRow
					data={{ "data-tuning-pulse": "" }}
					checked={value.enabled}
					label={t("pulseStyle")}
					description={t("pulseHint")}
					onChange={(enabled) => set((old) => ({ ...old, enabled }))}
				/>
			</RowList>
			{value.enabled && (
				<div className={panel.editor}>
					<div className={styles.preview} aria-hidden="true" style={tint(value.color)} {...badgeAttributes(value)}>
						<FolderIcon />
						<span>{t("project")}</span>
						<span className={styles.sample}>{(3).toLocaleString(locale)}</span>
					</div>
					<div className={styles.controls}>
						<label>
							{t("pulseShape")}
							<select
								data-pulse-option="shape"
								value={value.shape}
								onChange={(event) => {
									const shape = shapes.find((s) => s === event.currentTarget.value);
									if (shape) set((old) => ({ ...old, shape }));
								}}
							>
								{shapes.map((shape) => (
									<option value={shape} key={shape}>
										{t(shape)}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("color")}
							<select
								data-pulse-option="color"
								value={value.color}
								onChange={(event) => {
									const color = colors.find((c) => c === event.currentTarget.value);
									if (color) set((old) => ({ ...old, color }));
								}}
							>
								{colors.map((color) => (
									<option value={color} key={color}>
										{color === "plain" ? t("pulseTheme") : colorName(color)}
									</option>
								))}
							</select>
						</label>
						<label>
							{t("pulsePosition")}
							<select
								data-pulse-option="position"
								value={value.position}
								onChange={(event) => {
									const position = positions.find((p) => p === event.currentTarget.value);
									if (position) set((old) => ({ ...old, position }));
								}}
							>
								{positions.map((position) => (
									<option value={position} key={position}>
										{t(position)}
									</option>
								))}
							</select>
						</label>
					</div>
				</div>
			)}
		</section>
	);
}
