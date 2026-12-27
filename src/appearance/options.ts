import { tuning } from "../plugin.ts";
import { defaults, type Look, schema } from "./values.ts";

export { accents, corners, defaults, fonts, type Look, sizes, type TextArea, textAreas } from "./values.ts";
export const appearance = tuning.pageSlot<Look>("appearance", { initial: defaults, stored: { version: 1, schema } });

// Select controls return plain strings. Do not let an obsolete option invalidate a saved record.
export function choice<T extends string>(choices: readonly T[], raw: string): T | undefined {
	return choices.find((item) => item === raw);
}
