import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { createPortal, useArchived, useMessages } from "@earendil-works/pi-roam/v1/web";
import { type RefObject, useLayoutEffect, useState } from "react";
import { groupMessages } from "./messages.ts";
import { archiveCount } from "./model.ts";

// Only attach inside this rail's original disclosure. An unknown layout or
// disabled counts must not cause an archive read, even when it is folded.
export function useArchiveSlot(tree: RefObject<HTMLElement | null>, enabled: boolean) {
	const [target, setTarget] = useState<HTMLElement | null>(null);
	useLayoutEffect(() => {
		const browse = tree.current?.closest("[data-coding-browse]");
		if (!enabled || !browse || !CSS.supports("selector(:has(*))")) {
			setTarget(null);
			return;
		}
		// Coding may mount or replace its section independently of Places.
		// Watch the list of slots and the archive only, never the whole tree.
		const refresh = () => {
			watch.disconnect();
			watch.observe(browse, { childList: true });
			const section = browse.querySelector(':scope > [data-coding-section="pi.coding.archive-section"]');
			if (section) watch.observe(section, { childList: true, subtree: true });
			setTarget(
				section?.querySelector<HTMLElement>(
					"button[data-coding-archive-fold]:has(> [data-coding-archive-name] + span:last-of-type)",
				) ?? null,
			);
		};
		const watch = new MutationObserver(refresh);
		refresh();
		return () => watch.disconnect();
	}, [tree, enabled]);
	return enabled ? target : null;
}

// Share Coding's paged view, including its access checks and any pages the
// reader has opened. Never page through the archive just to count it.
export function ArchiveBadge({ target, root }: { target: HTMLElement; root: WorkspaceId }) {
	const { locale } = useMessages(groupMessages);
	const archive = useArchived(root, { screen: CodingApp });
	const count = archiveCount(archive, locale);
	return count === undefined ? null : createPortal(<small data-tuning-archive-count="">{count}</small>, target);
}
