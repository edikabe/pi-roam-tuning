// A preference sub-route survives a reload. Keep the 0.5 dock and project links valid.
export const tabs = [
	"appearance",
	"typography",
	"conversations",
	"sidebar",
	"dock",
	"tweaks",
	"assistant",
	"sync",
] as const;
export type Tab = (typeof tabs)[number];
export function navigation(piece: readonly string[], coding: boolean, owner: boolean, rootVisible: boolean) {
	const available = tabs.filter((tab) => {
		switch (tab) {
			case "dock":
				return owner || rootVisible;
			case "tweaks":
			case "conversations":
			case "sidebar":
				return coding;
			default:
				return true;
		}
	});
	const [name, id] = piece;
	const known = tabs.find((tab) => tab === name);
	const requested = known ?? (name ? "sidebar" : "appearance");
	const active: Tab = available.includes(requested) ? requested : "appearance";
	const project = active === "sidebar" ? (known ? id : name) : undefined;
	return { available, active, project };
}
