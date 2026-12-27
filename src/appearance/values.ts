import { bool, obj, oneOf, type Static } from "@earendil-works/pi-roam/v1";
import { themes } from "./themes.ts";

// Only these identifiers reach the page marker. No user-supplied CSS or remote fonts.
export const accents = ["auto", "sky", "iris", "magenta", "rose", "orange", "emerald", "teal", "slate"] as const;
export const corners = ["native", "square", "soft", "round"] as const;
export const fonts = ["native", "ui", "system", "serif", "mono"] as const;
export const sizes = ["small", "native", "large", "larger"] as const;
export const textAreas = ["docs", "chat", "rail"] as const;
export type TextArea = (typeof textAreas)[number];
export const lookFields = {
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
};
export const schema = obj(lookFields);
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
