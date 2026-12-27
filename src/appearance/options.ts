import { bool, obj, oneOf, type Static } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

// Only these identifiers reach the page marker. No user-supplied CSS or remote fonts.
export const themes = ["native", "graphite", "midnight", "nord", "oled"] as const;
export const accents = ["auto", "sky", "iris", "magenta", "rose", "orange", "emerald", "teal", "slate"] as const;
export const corners = ["native", "square", "soft", "round"] as const;
export const fonts = ["native", "ui", "system", "serif", "mono"] as const;
export const sizes = ["small", "native", "large", "larger"] as const;
export const textAreas = ["docs", "chat", "rail"] as const;
export type TextArea = (typeof textAreas)[number];
const schema = obj({
	theme: oneOf(...themes),
	accent: oneOf(...accents),
	corners: oneOf(...corners),
	reduceMotion: bool(),
	docsFont: oneOf(...fonts),
	chatFont: oneOf(...fonts),
	railFont: oneOf(...fonts),
	chatSize: oneOf(...sizes),
	railSize: oneOf(...sizes),
	highlight: bool(),
	distinguish: bool(),
});
export type Look = Static<typeof schema>;
export const defaults: Look = {
	theme: "native",
	accent: "auto",
	corners: "native",
	reduceMotion: false,
	docsFont: "ui",
	chatFont: "native",
	railFont: "native",
	chatSize: "native",
	railSize: "native",
	highlight: false,
	distinguish: false,
};
export const appearance = tuning.pageSlot<Look>("appearance", { initial: defaults, stored: { version: 1, schema } });

// Select controls return plain strings. Do not let an obsolete option invalidate a saved record.
export function choice<T extends string>(choices: readonly T[], raw: string): T | undefined {
	return choices.find((item) => item === raw);
}
