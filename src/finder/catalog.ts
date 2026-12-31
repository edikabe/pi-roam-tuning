import type { Tab } from "../navigation.ts";
export const goals = [
	"unreadGoal",
	"resumeGoal",
	"readGoal",
	"sortGoal",
	"styleGoal",
	"toolsGoal",
	"agentGoal",
	"syncGoal",
] as const;
export type Goal = (typeof goals)[number];
export type Entry = {
	tab: Tab;
	goal: Goal;
	label: string;
	target: string;
	terms?: string;
	requires?: string;
	fallback?: string;
};
function normalize(text: string) {
	return text
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, " ")
		.trim();
}
export function matches(query: string, fields: string[]) {
	const text = normalize(fields.join(" "));
	const words = normalize(query);
	return !query.trim() || (!!words && words.split(" ").every((word) => text.includes(word)));
}
export function groups(entries: Entry[], byGoal: boolean, query: string, title: (key: Goal | Tab) => string) {
	const keys = byGoal ? goals : [...new Set(entries.map((e) => e.tab))];
	return keys
		.map((key) => ({
			key,
			items: entries.filter(
				(e) =>
					(byGoal ? e.goal : e.tab) === key &&
					matches(query, [e.label, title(e.tab), e.terms ?? "", e.requires ?? ""]),
			),
		}))
		.filter((g) => g.items.length > 0);
}

export function quickMatches(entries: Entry[], active: Tab, query: string, title: (tab: Tab) => string) {
	if (!query.trim()) return [];
	return entries
		.filter((e) => matches(query, [e.label, title(e.tab), e.terms ?? "", e.requires ?? ""]))
		.sort((a, b) => Number(b.tab === active) - Number(a.tab === active));
}
