import { hasLeadingEmoji } from "./emoji.ts";

// Do not infer the row kind from its title. An archived folder has a lead
// icon before the text; a session, including a read-only one, never does.
export function sessionLabel(item: DOMStringMap | undefined, text: string | null, grouped = false, hasLead = false) {
	if (!item || text === null) return undefined;
	const native = item.codingItemOf === "session" || item.codingPinnedItem !== undefined;
	const extra =
		item.pulseRow !== undefined ||
		item.tuningBookmarkSession !== undefined ||
		(item.codingArchivedRow !== undefined && !hasLead);
	if (!native && !(grouped && extra)) return undefined;
	return hasLeadingEmoji(text) ? "emoji" : "plain";
}

// Observe the Coding tree only. Resource links (including a session's own Things)
// do not have data-coding-row. Don't inherit the kind of an enclosing level.
const link = "a[data-coding-row]";
const tag = "data-tuning-session-label";
export function watchLabels(tree: Element) {
	const grouped = !!tree.querySelector("[data-tuning-grouped]");
	const native = `${link} [data-coding-row-name]`;
	const label = grouped
		? `${native}, [data-coding-archived-name], [data-tuning-bookmark-session] [data-coding-row-name]`
		: native;
	function mark(node: Element) {
		const text = node.firstChild;
		const archive = node.hasAttribute("data-coding-archived-name");
		const item = archive
			? node.closest<HTMLElement>("[data-coding-archived-row]")
			: (node.closest(link)?.parentElement?.parentElement ??
				node.closest<HTMLElement>("[data-tuning-bookmark-session]"));
		const kind = sessionLabel(
			item?.dataset,
			node.childNodes.length === 1 && text?.nodeType === Node.TEXT_NODE ? text.textContent : null,
			grouped,
			archive && !!node.parentElement?.previousElementSibling,
		);
		if (kind) node.setAttribute(tag, kind);
		else if (node.hasAttribute(tag)) node.removeAttribute(tag);
	}
	function scan(node: Element) {
		if (node.matches(label)) mark(node);
		for (const name of node.querySelectorAll(label)) mark(name);
	}
	const observer = new MutationObserver((records) => {
		for (const record of records) {
			const target = record.target instanceof Element ? record.target : record.target.parentElement;
			if (target?.matches(label)) mark(target);
			for (const added of record.addedNodes) if (added instanceof Element) scan(added);
		}
	});
	scan(tree);
	observer.observe(tree, { subtree: true, characterData: true, childList: true });
	return () => {
		observer.disconnect();
		for (const node of tree.querySelectorAll(`[${tag}]`)) node.removeAttribute(tag);
	};
}
