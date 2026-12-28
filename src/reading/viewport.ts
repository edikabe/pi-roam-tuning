import { committedEntry } from "./mark-targets.ts";
import { offset, type Point, progress } from "./positions.ts";

// null: deliberately returned to the end. undefined: no reliable position to save.
export function measure(scroll: HTMLElement, list: HTMLElement): Point | null | undefined {
	const height = scroll.clientHeight;
	if (!height || scroll.hasAttribute("data-restoring")) return;
	const end = scroll.hasAttribute("data-reversed") ? 0 : scroll.scrollHeight - height;
	if (end - scroll.scrollTop <= 4) return null;
	const top = scroll.getBoundingClientRect().top;
	const rows = list.children;
	// Only inspect direct rows. A card may itself include a transcript.
	let lo = 0,
		hi = rows.length;
	while (lo < hi) {
		const mid = Math.floor((lo + hi) / 2);
		if (rows[mid].getBoundingClientRect().bottom <= top) lo = mid + 1;
		else hi = mid;
	}
	for (let i = lo; i < rows.length; i++) {
		const row = rows[i];
		const rect = row.getBoundingClientRect();
		if (rect.top >= top + height) break;
		const id = committedEntry(row);
		if (id !== undefined && rect.height > 0 && row.hasAttribute("data-row-key"))
			return { id, progress: progress(top - rect.top, rect.height) };
	}
}

// Use Pi's list restoration protocol, not revealEntry: no visit, outline or
// "message unavailable" screen for an old automatic position. Yield to Back,
// an explicit destination or the first user gesture, including during paging.
export function restore(scroll: HTMLElement, list: HTMLElement, point: Point) {
	const data = scroll.dataset;
	if (data.restoring !== undefined || data.scrollWanted !== undefined || data.followsEnd === undefined) return;
	const key = `entry:${point.id}`;
	let frame = 0;
	let attempts = 0;
	let stopped = false;
	const observer = new MutationObserver(schedule);
	const timeout = setTimeout(stop, 4000);
	function stop() {
		if (stopped) return;
		stopped = true;
		observer.disconnect();
		clearTimeout(timeout);
		cancelAnimationFrame(frame);
		if (data.restoring === "tuning") {
			if (data.scrollWanted === key) delete data.scrollWanted;
			delete data.restoring;
		}
	}
	function schedule() {
		if (!frame) frame = requestAnimationFrame(place);
	}
	function place() {
		frame = 0;
		if (!scroll.isConnected || data.restoring !== "tuning" || data.scrollWanted !== key) return stop();
		const row = list.querySelector(`:scope > [data-row-key][data-scroll-anchor="${key}"]`);
		if (!row || !scroll.clientHeight) return;
		const rect = row.getBoundingClientRect();
		if (!rect.height) return stop();
		const delta = rect.top - scroll.getBoundingClientRect().top + offset(point, rect.height);
		// Allow for wrapping after the row enters the viewport. Never keep steering
		// as new messages arrive or the user resizes the window.
		if (Math.abs(delta) > 1) scroll.scrollBy({ top: delta, behavior: "instant" });
		if (++attempts >= 3) stop();
		else schedule();
	}
	observer.observe(list, { childList: true });
	observer.observe(scroll, {
		attributes: true,
		attributeFilter: ["data-restoring", "data-scroll-wanted", "data-scroll-wanted-at"],
	});
	data.restoring = "tuning";
	data.scrollWanted = key;
	schedule();
	return stop;
}
