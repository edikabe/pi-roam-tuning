import { bool } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

export const bannerApps = tuning.pageSlot<boolean>("banner-apps", {
	initial: true,
	stored: { version: 1, schema: bool() },
});
export const pinActions = tuning.pageSlot<boolean>("pin-actions", {
	initial: true,
	stored: { version: 1, schema: bool() },
});
export const pinDock = tuning.pageSlot<boolean>("pin-dock", {
	initial: true,
	stored: { version: 1, schema: bool() },
});

// Render the dock exactly once. When pinned alone it sticks in the body as actions scroll away.
export function dockPlacement(actions: boolean, dock: boolean) {
	return { header: actions && dock, sticky: !actions && dock };
}

// Leave at least half the viewport for navigation, even with wrapped shortcuts.
export function pinSizes(height: number, actions: number, dock: boolean) {
	const budget = Math.floor(height / 2);
	const top = actions > 0 && actions <= budget ? actions : 0;
	const room = Math.min(budget - top, Math.floor(height / 3));
	return { top, limit: dock && room >= 64 ? room : 0 };
}

export function watchPins(marker: HTMLElement, actions: boolean, dock: boolean) {
	const rail = marker.closest<HTMLElement>("[data-coding-rail]");
	const scroll = rail?.closest<HTMLElement>("[data-coding-rail-scroll]");
	const header = rail?.querySelector<HTMLElement>(":scope > [data-coding-rail-actions]");
	const list = rail?.querySelector<HTMLElement>(":scope > [data-coding-browse]");
	const panel = dock
		? rail?.querySelector<HTMLElement>(':scope > [data-coding-browse] > [data-coding-section="edikabe.tuning.dock"]')
		: null;
	if (!scroll || !list || !header || (!actions && !panel)) return;
	let active = scroll;
	const shade = () => marker.toggleAttribute("data-pin-scrolled", active.scrollTop > 0);
	const update = () => {
		const { top, limit } = pinSizes(scroll.clientHeight, actions ? header.offsetHeight : 0, dock && !!panel);
		marker.toggleAttribute("data-pin-actions", !!top);
		marker.toggleAttribute("data-pin-dock", !!limit);
		scroll.style.setProperty("--tuning-rail-height", `${scroll.clientHeight}px`);
		const next = top ? list : scroll;
		if (next !== active) {
			active.removeEventListener("scroll", shade);
			active = next;
		}
		if (!top && !limit) {
			active.removeEventListener("scroll", shade);
			marker.removeAttribute("data-pin-scrolled");
			return;
		}
		active.addEventListener("scroll", shade, { passive: true });
		shade();
		scroll.style.setProperty("--tuning-limit", `${limit}px`);
		scroll.style.setProperty("--tuning-padding", `${Math.min(limit, panel?.offsetHeight ?? 0)}px`);
	};

	const observer = new ResizeObserver(update);
	for (const el of [scroll, header, panel]) if (el) observer.observe(el);

	update();
	return () => {
		observer.disconnect();
		active.removeEventListener("scroll", shade);
		for (const key of ["rail-height", "limit", "padding"]) scroll.style.removeProperty(`--tuning-${key}`);
		for (const key of ["actions", "dock", "scrolled"]) marker.removeAttribute(`data-pin-${key}`);
	};
}
