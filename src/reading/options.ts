import { bool, obj, oneOf, opt, type Static } from "@earendil-works/pi-roam/v1";

export const modes = ["native", "flow", "outline", "focus"] as const;
export const times = ["native", "hover", "always"] as const;
export const readingSchema = obj({
	mode: oneOf(...modes),
	marks: opt(bool()),
	resume: opt(bool()),
	breadcrumbs: bool(),
	times: oneOf(...times),
	zen: bool(),
});
export type Reading = Static<typeof readingSchema>;
export const defaultReading: Reading = { mode: "native", breadcrumbs: false, times: "native", zen: false };

// Keep the v1 wire format: all three pre-release choices now open the same
// title menu. Do not rewrite local or synced preferences just by reading them.
export function hasIndex({ mode }: Reading) {
	return mode !== "native";
}
export function toggleIndex(saved: Reading, enabled: boolean): Reading["mode"] {
	if (hasIndex(saved) === enabled) return saved.mode;
	return enabled ? "outline" : "native";
}

export function hasBookmarks(options: Reading) {
	return hasIndex(options) && options.marks === true;
}
export function withBookmarks(options: Reading, on: boolean): Reading {
	const { marks: _marks, ...rest } = options;
	return on ? { ...rest, marks: true } : rest;
}

export function withResume(options: Reading, on: boolean): Reading {
	const { resume: _resume, ...rest } = options;
	return on ? { ...rest, resume: true } : rest;
}
