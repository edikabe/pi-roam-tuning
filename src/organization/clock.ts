// Use one track per rail, not a length guessed from the language. Pi replaces a
// short time with longer localized words (and sometimes an activity mark).
// Measure only the intrinsic time spans, never the column we resize.
const time = "[data-coding-session-time]";
const property = "--tuning-clock";

export function clockWidth(widths: Iterable<number>) {
	let widest = 0;
	for (const width of widths) if (Number.isFinite(width) && width > widest) widest = width;
	return Math.ceil(widest);
}

export function watchClockColumn(browse: HTMLElement) {
	const widths = new Map<Element, number>();
	let current = 0;
	function publish() {
		const width = clockWidth(widths.values());
		if (current === width) return;
		current = width;
		if (width) browse.style.setProperty(property, `${width}px`);
		else browse.style.removeProperty(property);
	}
	const sizes = new ResizeObserver((entries) => {
		for (const entry of entries) widths.set(entry.target, entry.contentRect.width);
		publish();
	});
	function visit(node: Node, action: (element: Element) => void) {
		if (!(node instanceof Element)) return;
		if (node.matches(time)) action(node);
		for (const child of node.querySelectorAll(time)) action(child);
	}
	const add = (node: Element) => sizes.observe(node);
	const remove = (node: Element) => {
		sizes.unobserve(node);
		widths.delete(node);
	};
	const changes = new MutationObserver((records) => {
		const before = widths.size;
		for (const record of records) {
			for (const node of record.removedNodes) visit(node, remove);
			for (const node of record.addedNodes) visit(node, add);
		}
		if (before !== widths.size) publish();
	});
	visit(browse, add);
	changes.observe(browse, { childList: true, subtree: true });
	return () => {
		changes.disconnect();
		sizes.disconnect();
		browse.style.removeProperty(property);
	};
}
