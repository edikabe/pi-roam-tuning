import { bool } from "@earendil-works/pi-roam/v1";
import { tuning } from "./plugin.ts";

// Starting a shell requires a local opt-in, never a synced or previewed choice.
export const autoTerminal = tuning.pageSlot<boolean>("auto-terminal", {
	initial: false,
	stored: { version: 1, schema: bool() },
});

export const terminalTabs = tuning.pageSlot<boolean>("terminal-tabs", {
	initial: false,
	stored: { version: 1, schema: bool() },
});
export const hideSingle = tuning.pageSlot<boolean>("terminal-hide-single", {
	initial: true,
	stored: { version: 1, schema: bool() },
});
export function terminalLayout(tabs: boolean, hide: boolean) {
	return !tabs ? "native" : hide ? "compact" : "tabs";
}

// A hidden tab can stay mounted. Consume each opening before clicking, even
// when the native action fails. Only machine/access loading can defer it.
export type Phase = "hidden" | "waiting" | "handled";
export function inspect(
	previous: Phase,
	visible: boolean,
	empty: boolean,
	ready: boolean,
): { phase: Phase; create: boolean } {
	if (!visible) return { phase: "hidden", create: false };
	if (previous === "handled" || !empty) return { phase: "handled", create: false };
	return ready ? { phase: "handled", create: true } : { phase: "waiting", create: false };
}
const selector = "section[data-terminals-pane]";
const kept = "data-coding-strip-kept";
function visible(pane: Element) {
	return pane.isConnected && !pane.closest(`[${kept}]`) && pane.getClientRects().length > 0;
}
export function watchTerminals(doc: Document) {
	const phases = new WeakMap<Element, Phase>();
	// Enabling the preference is not an opening.
	for (const pane of doc.querySelectorAll(selector)) phases.set(pane, visible(pane) ? "handled" : "hidden");
	const observer = new MutationObserver((records) => {
		const changed = new Set<Element>();
		function collect(node: Node) {
			if (!(node instanceof Element)) return;
			if (node.matches(selector)) changed.add(node);
			else if (node.childElementCount)
				node.querySelectorAll(selector).forEach((pane) => {
					changed.add(pane);
				});
		}
		for (const record of records) {
			if (record.attributeName === kept) collect(record.target);
			if (record.target instanceof Element) {
				const pane = record.target.closest(selector);
				if (pane && phases.get(pane) === "waiting") changed.add(pane);
			}
			for (const node of record.addedNodes) collect(node);
		}
		for (const pane of changed) {
			const empty = pane.querySelector("[data-terminals-empty]");
			const button = empty?.querySelector<HTMLButtonElement>(
				'button[data-terminals-new]:enabled:not([aria-disabled="true"])',
			);
			const next = inspect(
				phases.get(pane) ?? "hidden",
				visible(pane),
				!!empty,
				!!button && !button.closest("[inert],[hidden]"),
			);
			phases.set(pane, next.phase);
			if (next.create) button?.click();
		}
	});
	observer.observe(doc.body, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: [kept, "disabled", "aria-disabled"],
	});
	return () => observer.disconnect();
}
