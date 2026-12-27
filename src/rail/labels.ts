import { hasLeadingEmoji } from "./emoji.ts";

// Pi recreates a pinned session as a different kind of *list item*. Classify both
// here so the layout only needs one marker. Never copy a title or ID into it.
export function sessionLabel(item: DOMStringMap | undefined, text: string | null) {
	if (!item || text === null) return undefined;
	if (item.codingItemOf !== "session" && item.codingPinnedItem === undefined) return undefined;
	return hasLeadingEmoji(text) ? "emoji" : "plain";
}

// Observe the Coding tree only. Resource links (including a session's own Things)
// do not have data-coding-row. Don't inherit the kind of an enclosing level.
const link = "a[data-coding-row]";
const label = `${link} [data-coding-row-name]`;
const tag = "data-tuning-session-label";
export function watchLabels(tree: Element) {
	function mark(node: Element) {
		const text = node.firstChild;
		const item = node.closest(link)?.parentElement?.parentElement;
		const kind = sessionLabel(
			item?.dataset,
			node.childNodes.length === 1 && text?.nodeType === Node.TEXT_NODE ? text.textContent : null,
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
