import { fromStart } from "./stability.ts";

// Pi pins the end again after a resize unless it owns a transient restore.
// Borrow that protocol only while the composer is reflowing, never on send.
const marker = "tuning-typing";
export function guardTyping(scroll: HTMLElement) {
	const pane = scroll.closest<HTMLElement>("[data-attach-drop]");
	if (!pane || typeof ResizeObserver === "undefined") return;
	let frame = 0;
	let point: { top: number; height: number } | undefined;
	const data = scroll.dataset;
	function release() {
		cancelAnimationFrame(frame);
		point = undefined;
		if (data.restoring === marker) delete data.restoring;
	}
	function adjust() {
		if (
			!point ||
			data.restoring !== marker ||
			data.scrollWanted !== undefined ||
			!scroll.clientHeight ||
			point.height === scroll.clientHeight
		)
			return;
		const delta = point.top - fromStart(scroll);
		if (Math.abs(delta) >= 1) scroll.scrollBy({ top: delta, behavior: "instant" });
	}
	function start(e: Event) {
		if (
			!(e.target instanceof Element) ||
			!e.target.matches("[data-main-foot] [data-message]") ||
			e.target.closest("[data-attach-drop]") !== pane
		)
			return;
		if (
			!scroll.clientHeight ||
			data.followsEnd === undefined ||
			data.scrollWanted !== undefined ||
			(data.restoring !== undefined && data.restoring !== marker)
		)
			return;
		cancelAnimationFrame(frame);
		point ??= { top: fromStart(scroll), height: scroll.clientHeight };
		data.restoring = marker;
		frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(release);
		});
	}
	const observer = new ResizeObserver(adjust);
	observer.observe(scroll);
	const events = new AbortController();
	const options = { capture: true, passive: true, signal: events.signal };
	pane.addEventListener("beforeinput", start, options);
	for (const name of ["wheel", "pointerdown", "touchstart", "submit"]) pane.addEventListener(name, release, options);
	pane.addEventListener(
		"keydown",
		(e) => {
			if (e.key === "Enter" || !point || !(e.target instanceof Element && e.target.matches("[data-message]")))
				release();
		},
		options,
	);
	return () => {
		events.abort();
		observer.disconnect();
		release();
	};
}
