// A single order for the gallery, the collection filter and the stored IDs.
export const collections = [
	{ id: "themeClassics", items: ["native", "graphite", "midnight", "nord", "oled"] },
	{ id: "themeNature", items: ["forest", "matcha", "lagoon", "ocean", "glacier"] },
	{ id: "themeWarm", items: ["coffee", "honey", "dune", "terracotta", "cherry"] },
	{ id: "themeCreative", items: ["sakura", "lavender", "synthwave", "neon", "terminal"] },
] as const;
export type Theme = (typeof collections)[number]["items"][number];
export const themes = collections.flatMap<Theme>((collection) => collection.items);
export const gallery = [...collections, { id: "themeAll", items: themes }] as const;

// Browsing a different collection is never a preference change. Reopening starts on the active theme.
export function themeCollection(theme: Theme, filter?: string) {
	return (
		gallery.find((group) => group.id === filter) ??
		collections.find((group) => group.items.some((id) => id === theme)) ??
		collections[0]
	);
}
