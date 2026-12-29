const tag = "data-tuning-unread";
const selector = "a[data-coding-row], [data-tuning-bookmark-session][data-tuning-bookmark]";
export function markedRow(data: DOMStringMap, ids: ReadonlySet<string>) {
	const id = data.codingRow ?? (data.tuningBookmarkSession !== undefined ? data.tuningBookmark : undefined);
	return !!id && ids.has(id);
}
export function watchUnread(tree: Element, list: string[], label: string) {
	const ids = new Set(list);
	function mark(node: HTMLElement) {
		const name = node.querySelector("[data-coding-row-name]");
		if (!name) return;
		if (markedRow(node.dataset, ids)) name.setAttribute(tag, label);
		else name.removeAttribute(tag);
	}
	function scan(node: Element) {
		const parent = node.closest<HTMLElement>(selector);
		if (parent) mark(parent);
		for (const row of node.querySelectorAll<HTMLElement>(selector)) mark(row);
	}
	const observer = new MutationObserver((records) => {
		for (const record of records) {
			if (record.type === "attributes" && record.target instanceof HTMLElement) mark(record.target);
			for (const node of record.addedNodes) if (node instanceof Element) scan(node);
		}
	});
	scan(tree);
	observer.observe(tree, {
		subtree: true,
		childList: true,
		attributeFilter: ["data-coding-row", "data-tuning-bookmark", "data-tuning-bookmark-session"],
	});
	return () => {
		observer.disconnect();
		for (const node of tree.querySelectorAll(`[${tag}]`)) node.removeAttribute(tag);
	};
}
