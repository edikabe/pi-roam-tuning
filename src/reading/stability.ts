// A native anchor may already have absorbed some or all of the inserted rows.
// Don't undo a concurrent gesture, or compensate a second time on reversed lists.
export function prependShift(growth: number, movement: number, atEnd: boolean) {
	if (growth < 1 || Math.abs(growth - movement) < 1) return 0;
	if (Math.abs(movement) > 1 && !atEnd) return 0;
	return growth - movement;
}

export function fromStart(scroll: Pick<HTMLElement, "scrollTop" | "scrollHeight" | "clientHeight" | "dataset">) {
	return scroll.scrollTop + (scroll.dataset.reversed === undefined ? 0 : scroll.scrollHeight - scroll.clientHeight);
}

function anchor(scroll: HTMLElement, list: HTMLElement) {
	if (
		!scroll.clientHeight ||
		scroll.dataset.reversed !== undefined ||
		scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 1
	)
		return;
	const top = scroll.getBoundingClientRect().top;
	const rows = list.children;
	let lo = 0,
		hi = rows.length;
	while (lo < hi) {
		const mid = (lo + hi) >> 1;
		if (rows[mid].getBoundingClientRect().bottom <= top) lo = mid + 1;
		else hi = mid;
	}
	const row = rows[lo];
	if (!row || row.getAttribute("data-row-key") === "edge") return;
	return {
		row,
		key: row.getAttribute("data-scroll-anchor"),
		y: row.getBoundingClientRect().top - top + scroll.scrollTop,
		position: scroll.scrollTop,
		height: scroll.scrollHeight,
		width: scroll.clientWidth,
		view: scroll.clientHeight,
	};
}

// A delayed image or wrapping change can move the anchor in either direction.
// A simultaneous wheel step is not a layout shift: add only the row's change
// in document coordinates, never restore its old screen position.
export function lateShift(change: number, movement: number, total: number) {
	if (Math.abs(change) < 1 || Math.abs(change - movement) < 1 || Math.abs(change - total) > 1) return 0;
	// Same-direction movement is ambiguous (partial native correction or input).
	if (change * movement > 0 && Math.abs(movement) > 1) return 0;
	return change;
}

// Watch late layout only after a page actually missed native anchoring. Don't
// track individual messages, hold the viewport indefinitely, or poll frames.
export function guardHistory(scroll: HTMLElement, list: HTMLElement) {
	let held: ReturnType<typeof anchor>;
	let timer: number | undefined;
	const resize =
		typeof ResizeObserver === "undefined"
			? undefined
			: new ResizeObserver(() => {
					if (timer !== undefined && held && held.height !== scroll.scrollHeight) reconcile(false);
				});
	function stop() {
		if (timer === undefined) return;
		window.clearTimeout(timer);
		timer = undefined;
		resize?.disconnect();
	}
	function watch() {
		if (!resize) return;
		window.clearTimeout(timer);
		timer = window.setTimeout(stop, 1200);
		resize.observe(list, { box: "border-box" });
	}
	function capture() {
		// Scroll events can precede ResizeObserver in the same frame. Account for
		// the changed geometry before replacing the anchor with the next one.
		if (timer !== undefined && held && held.height !== scroll.scrollHeight) reconcile(false);
		else held = anchor(scroll, list);
		if (!held) stop();
	}
	function reconcile(page: boolean) {
		if (!held) return;
		const { row, key, y, position, width, view, height } = held;
		if (
			!scroll.clientHeight ||
			scroll.clientWidth !== width ||
			scroll.clientHeight !== view ||
			scroll.dataset.restoring !== undefined ||
			scroll.dataset.scrollWanted !== undefined ||
			scroll.dataset.reversed !== undefined ||
			row.parentElement !== list ||
			row.getAttribute("data-scroll-anchor") !== key
		) {
			held = undefined;
			stop();
			return;
		}
		const current = row.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
		const movement = scroll.scrollTop - position;
		const atEnd = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop <= 1;
		const delta = page
			? prependShift(current - y, movement, atEnd)
			: atEnd
				? 0
				: lateShift(current - y, movement, scroll.scrollHeight - height);
		if (delta) {
			scroll.scrollBy({ top: delta, behavior: "instant" });
			if (page) watch();
		}
		held = anchor(scroll, list);
		if (!held) stop();
	}
	const observer = new MutationObserver((records) => {
		const row = held?.row;
		if (!row) return;
		if (
			records.some((record) =>
				Array.from(record.addedNodes).some(
					(node) =>
						node.parentElement === list && node.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING,
				),
			)
		)
			reconcile(true);
	});
	observer.observe(list, { childList: true });
	scroll.addEventListener("scroll", capture, { capture: true, passive: true });
	return () => {
		stop();
		observer.disconnect();
		scroll.removeEventListener("scroll", capture, true);
	};
}
