import { type RefObject, useLayoutEffect, useState } from "react";
import { atViewport } from "./navigation.ts";
import type { Question } from "./questions.ts";

// Only adapt the direct rows of this instance of Pi's list. The message contents,
// actions, live cards and scroll container continue to belong to the native view.
export function useList(host: RefObject<HTMLDivElement | null>) {
	const [list, set] = useState<HTMLElement | null>(null);
	useLayoutEffect(() => {
		const root = host.current;
		if (!root) return;
		const read = () =>
			set(root.querySelector(":scope > [data-transcript] [data-transcript-scroller] > [data-selectable]"));
		read();
		const changes = new MutationObserver(read);
		changes.observe(root, { childList: true });
		return () => changes.disconnect();
	}, [host]);
	return list;
}
function prompt(list: HTMLElement, id: number) {
	return list.querySelector<HTMLElement>(`:scope > [data-row-key][data-scroll-anchor="entry:${id}"]`);
}
function entry(row: HTMLElement) {
	const key = row.dataset.scrollAnchor;
	return key?.startsWith("entry:") ? Number(key.slice(6)) : undefined;
}
// Resolve after native placement as well as on repeat visits to an entry. Pi
// remembers those visits, so changing revealEntry alone needn't move the list.
export function useJump(list: HTMLElement | null, jump: Pick<Question, "id"> | undefined) {
	useLayoutEffect(() => {
		const scroll = list?.parentElement;
		if (!list || !scroll || !jump) return;
		let frame = 0;
		const changes = new MutationObserver(place);
		function place() {
			if (!list || !scroll || !jump) return;
			const row = prompt(list, jump.id);
			if (!row || !row.getClientRects().length) return;
			changes.disconnect();
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				if (row.isConnected)
					scroll.scrollBy({
						top: row.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 18,
						behavior: "instant",
					});
			});
		}
		changes.observe(list, { childList: true });
		place();
		return () => {
			changes.disconnect();
			cancelAnimationFrame(frame);
		};
	}, [list, jump]);
}
export function usePosition(
	list: HTMLElement | null,
	questions: readonly Question[],
	pick: (id: Question["id"]) => void,
) {
	useLayoutEffect(() => {
		const scroll = list?.parentElement;
		if (!list || !scroll || !questions.length) return;
		const ids = new Map(questions.map((q) => [Number(q.id), q.id]));
		let frame = 0;
		let rows: HTMLElement[] = [];
		const read = () => {
			frame = 0;
			const top = scroll.getBoundingClientRect().top;
			const remaining = scroll.hasAttribute("data-reversed")
				? -scroll.scrollTop
				: scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop;
			const row = atViewport(
				rows,
				scroll.clientHeight,
				remaining <= 2,
				(row) => row.getBoundingClientRect().top - top,
			);
			const id = row && ids.get(entry(row) ?? -1);
			if (id !== undefined) pick(id);
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(read);
		};
		const refresh = () => {
			rows = Array.from(
				list.querySelectorAll<HTMLElement>(':scope > [data-row-key][data-scroll-anchor^="entry:"]'),
			).filter((row) => ids.has(entry(row) ?? -1));
		};
		refresh();
		const changes = new MutationObserver(refresh);
		changes.observe(list, { childList: true });
		scroll.addEventListener("scroll", schedule);
		return () => {
			scroll.removeEventListener("scroll", schedule);
			changes.disconnect();
			cancelAnimationFrame(frame);
		};
	}, [list, questions, pick]);
}
// No handlers on messages themselves: keep tap-to-select, links and the native
// action menus. A second tap dismisses the time without a layout shift.
export function useTapTime(list: HTMLElement | null) {
	useLayoutEffect(() => {
		if (!list) return;
		let open: Element | null = null;
		function tap(event: PointerEvent) {
			if (
				event.pointerType === "mouse" ||
				!(event.target instanceof Element) ||
				event.target.closest("a,button,input,textarea,select")
			)
				return;
			const row = event.target.closest("[data-transcript-user],[data-transcript-answer]");
			open?.removeAttribute("data-tuning-time");
			open = row === open ? null : row;
			open?.setAttribute("data-tuning-time", "");
		}
		list.addEventListener("pointerup", tap);
		return () => {
			list.removeEventListener("pointerup", tap);
			open?.removeAttribute("data-tuning-time");
		};
	}, [list]);
}
