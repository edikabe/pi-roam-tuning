import { usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { tuning } from "../plugin.ts";
import { same } from "../sync/profile.ts";
import type { Settings } from "./plan.ts";

// A plain (never `stored`) slot. Rendering a suggestion must not call a preference setter.
export type Trial = { owner: string; before: Settings; after: Settings };
export const preview = tuning.pageSlot<Trial | null>("preview", { initial: null });
export function useShown<K extends keyof Settings>(key: K, saved: Settings[K]): Settings[K] {
	const [trial] = usePageSlot(preview);
	return trial && same(trial.before[key], saved) ? trial.after[key] : saved;
}
