import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { themes } from "../appearance/themes.ts";
import { corners, fonts, sizes } from "../appearance/values.ts";
import { Glyph } from "../folders.tsx";
import { messages } from "../messages.ts";
import { paletteMessages } from "../palette.ts";
import { type FolderStyle, type Pin, widths } from "../preferences.ts";
import type { TargetType } from "../targets.ts";
import styles from "./card.module.css";
import { words } from "./messages.ts";
import { type Change, pinKey } from "./plan.ts";

const labels = [...themes, ...fonts, ...sizes, ...corners, ...widths];
export function ChangeLine({
	row,
	pins,
	checked,
	toggle,
}: {
	row: Change;
	pins: ReadonlyMap<string, string>;
	checked: boolean;
	toggle: () => void;
}) {
	const { t } = useMessages(messages);
	const { t: say } = useMessages(words);
	const { t: palette } = useMessages(paletteMessages);
	function label() {
		switch (row.key) {
			case "folder":
				return row.target.type === "space" ? t("spaceLabel", row.target.title) : row.target.title;
			case "docsFont":
				return `${t("docsTitle")} · ${t("font")}`;
			case "chatFont":
			case "chatSize":
				return `${t("conversations")} · ${t(row.key === "chatFont" ? "font" : "size")}`;
			case "railFont":
			case "railSize":
				return `${t("sidebar")} · ${t(row.key === "railFont" ? "font" : "size")}`;
			case "width":
				return t("chat");
			case "sidebar":
				return t("label");
			case "showColors":
				return t("placeStyles");
			case "showDock":
				return t("dock");
			default:
				return t(row.key);
		}
	}
	function place(style: FolderStyle, type: TargetType) {
		return (
			<span className={styles.folder}>
				<Glyph type={type} style={style} />
				<span>
					{style.symbol ? palette(style.symbol) : t(type)} ·{" "}
					{style.color === "plain" ? t("plain") : palette(style.color)}
				</span>
			</span>
		);
	}
	function links(items: Pin[] | null) {
		return items === null
			? say("automatic")
			: !items.length
				? say("empty")
				: items.map((p) => pins.get(pinKey(p)) ?? say("unavailable")).join(" · ");
	}
	function value(side: "before" | "after") {
		if (row.key === "folder") return place(row[side], row.target.type);
		if (row.key === "shortcuts") return links(row[side]);
		const v = row[side];
		if (typeof v === "boolean") return say(v ? "on" : "off");
		if (v === null) return say("automatic");
		if (row.key === "accent") return v === "auto" ? t("auto") : palette(v);
		if ((row.key === "chatSize" || row.key === "railSize") && v === "native") return t("plain");
		// All remaining values come from the closed theme, font, size, width and corner enums.
		const label = labels.find((id) => id === v);
		return label ? t(label) : t("unavailable");
	}
	return (
		<label className={styles.row} data-selected={checked}>
			<input type="checkbox" checked={checked} data-tuning-change={row.id} onChange={toggle} />
			<span className={styles.field}>{label()}</span>
			<span className={styles.from}>
				<span className={styles.sr}>{say("before")}: </span>
				{value("before")}
			</span>
			<span aria-hidden="true">→</span>
			<span className={styles.to}>
				<span className={styles.sr}>{say("after")}: </span>
				{value("after")}
			</span>
		</label>
	);
}
