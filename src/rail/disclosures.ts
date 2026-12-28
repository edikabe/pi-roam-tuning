import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import type { RailModel, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { isBranch } from "./branches.ts";

// Only act on a level's own disclosure. A move, a menu, a shortcut or an
// inert ancestor must never become a write to Pi's expansion state.
export function isLevel(id: string | undefined, row: string | undefined): id is WorkspaceId {
	return !!id && id === row;
}

export type TreeModel = Pick<RailModel, "root" | "toggle">;
export type CloseGroups = (ids: readonly string[]) => void;
export function browseOf(marker: HTMLElement | null, root: WorkspaceId) {
	const browse = marker?.closest("[data-coding-rail]")?.querySelector<HTMLElement>("[data-coding-browse]");
	if (!browse || !CSS.supports("selector(:has(*))")) return;
	const places = browse.querySelector<HTMLElement>("[data-coding-places]");
	if (places?.dataset.codingPlaces === root) return browse;
}

const enabled = 'button[aria-expanded]:not(:disabled, [aria-disabled="true"])';
const level = "[data-coding-places] button[data-coding-fold]";
const headings = [
	"[data-coding-places] [data-tuning-group] > button",
	"[data-coding-places] button[data-coding-things-group]",
	"[data-coding-places] button[data-coding-things-fold]",
	"[data-coding-archive] button[data-coding-archive-fold]",
	"[data-pulse] > button:has(> [data-pulse-label])",
].join(",");
export const heading = `${enabled}:is(${headings})`;
const disclosure = `${enabled}:is(${level},${headings})`;

export function rowButton(browse: HTMLElement, row: RailRow, model: RailModel) {
	if (!browse.isConnected || !isBranch(row, model)) return;
	const button = browse.querySelector<HTMLButtonElement>(`${level}[data-coding-fold="${CSS.escape(row.workspace)}"]`);
	if (button && branchOf(button)) return button;
}

export function branchOf(button: HTMLButtonElement) {
	if (!button.isConnected || !button.matches(disclosure)) return;
	if (button.matches(heading)) return button.parentElement ?? undefined;
	const item = button.closest<HTMLElement>("[data-coding-item-of]");
	if (item && isLevel(button.dataset.codingFold, item.dataset.codingItem)) return item;
}

// Pi owns level state. For other native folds use the actual button, not private slots.
function change(button: HTMLButtonElement, model: TreeModel, open: boolean) {
	if (!button.isConnected || button.getAttribute("aria-expanded") !== String(!open)) return;
	const id = button.dataset.codingFold;
	if (id === undefined) button.click();
	else if (isLevel(id, button.closest<HTMLElement>("[data-coding-item-of]")?.dataset.codingItem))
		model.toggle(id, open);
}

export function collapseTree(tree: HTMLElement, model: TreeModel, closeGroups?: CloseGroups) {
	// Snapshot first; visit children before unmounting their parents. Don't
	// turn groups that were already closed by default into manual choices.
	const buttons = tree.querySelectorAll<HTMLButtonElement>(`${disclosure}[aria-expanded="true"]`);
	const ids: string[] = [];
	for (const button of [...buttons].reverse()) {
		const group = button.parentElement?.dataset.tuningGroup;
		if (group) ids.push(group);
		else change(button, model, false);
	}
	if (ids.length) closeGroups?.(ids);
}

// Opening a level mounts the next one asynchronously. Follow newly inserted
// buttons only, never a later aria-expanded change or the rest of the rail.
export function expandTree(tree: HTMLElement, model: TreeModel) {
	return followExpansion<HTMLButtonElement>(
		(show, signal) => {
			const visit = (node: Element) => {
				if (node instanceof HTMLButtonElement && node.matches(disclosure)) show(node);
				for (const button of node.querySelectorAll<HTMLButtonElement>(disclosure)) show(button);
			};
			const observer = new MutationObserver((records) => {
				for (const record of records)
					for (const node of record.addedNodes) {
						if (node instanceof Element && tree.contains(node)) visit(node);
					}
			});
			observer.observe(tree, { childList: true, subtree: true });
			signal.addEventListener("abort", () => observer.disconnect(), { once: true });
			visit(tree);
		},
		(button) => change(button, model, true),
	);
}

// A level can arrive in several overlapping batches. Never revisit a button
// the person has since closed. Release the observer on cancellation or after
// ten seconds with no new disclosures, even if a level failed to load.
export function followExpansion<T extends object>(
	watch: (visit: (node: T) => void, signal: AbortSignal) => void,
	show: (node: T) => void,
) {
	const seen = new WeakSet<T>();
	const controller = new AbortController();
	const { signal } = controller;
	const idle = 10_000;
	let timer = setTimeout(stop, idle);
	function stop() {
		clearTimeout(timer);
		controller.abort();
	}
	try {
		watch((node) => {
			if (signal.aborted || seen.has(node)) return;
			seen.add(node);
			clearTimeout(timer);
			timer = setTimeout(stop, idle);
			show(node);
		}, signal);
	} catch (error) {
		stop();
		throw error;
	}
	return stop;
}
