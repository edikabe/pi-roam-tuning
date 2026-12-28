import type { Point } from "./positions.ts";

// A scroll event can also come from layout, a streaming reply or Pi itself.
// Save once after a local gesture, including the momentum after a touch.
export function gesture(
	current: () => Point | undefined,
	sample: () => Point | null | undefined,
	commit: (before: Point | undefined, next: Point | null) => void,
) {
	let pending: { before: Point | undefined; moved: boolean } | undefined;
	let timer: ReturnType<typeof setTimeout>;
	function discard() {
		clearTimeout(timer);
		pending = undefined;
	}
	function flush() {
		const reading = pending;
		discard();
		if (!reading?.moved) return;
		const next = sample();
		if (next !== undefined) commit(reading.before, next);
	}
	function defer() {
		clearTimeout(timer);
		timer = setTimeout(flush, 280);
	}
	return {
		discard,
		flush,
		begin() {
			pending ??= { before: current(), moved: false };
			defer();
		},
		moved() {
			if (!pending) return;
			pending.moved = true;
			defer();
		},
	};
}
