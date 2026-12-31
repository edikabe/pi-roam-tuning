import { bool, obj, oneOf, type Static } from "@earendil-works/pi-roam/v1";
import { colors } from "../palette-data.ts";
import { tuning } from "../plugin.ts";

export const shapes = ["count", "dot"] as const;
export const positions = ["after", "before", "end"] as const;
const schema = obj({
	enabled: bool(),
	shape: oneOf(...shapes),
	position: oneOf(...positions),
	color: oneOf(...colors),
});
type Appearance = Static<typeof schema>;
export const pulseBadges = tuning.pageSlot<Appearance>("pulse-badges", {
	initial: { enabled: false, shape: "count", position: "after", color: "plain" },
	stored: { version: 1, schema },
});

export function hasPulse(sections: readonly { part: string }[] | undefined) {
	return sections?.some(({ part }) => part === "edikabe.pulse.activity") ?? false;
}

export function badgeAttributes(value: Appearance) {
	return value.enabled
		? {
				"data-tuning-pulse-shape": value.shape,
				"data-tuning-pulse-position": value.position,
				"data-tuning-pulse-tint": value.color === "plain" ? undefined : value.color,
			}
		: {};
}
