import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffectEvent, useLayoutEffect, useRef } from "react";
import { useAccount, useSetting } from "../sync/connection.ts";
import { gesture } from "./gesture.ts";
import { type Point, remember, savedPosition } from "./positions.ts";
import { measure, restore } from "./viewport.ts";

// Reader is keyed by session/conversation. Read the profile once for placement,
// never on subsequent sync notifications or after clearing a link.
export function useResume(
	list: HTMLElement | null,
	{ session, conversation, revealEntry }: TranscriptProps,
	enabled: boolean,
	jump?: Point["id"],
) {
	const [positions, save] = useSetting("positions");
	const { status, profile } = useAccount();
	const ready = status === "ready";
	const synced = !!profile;
	const opened = useRef(false);
	const interrupt = useRef<(() => void) | undefined>(undefined);
	const current = useEffectEvent(() =>
		conversation ? savedPosition(positions, { session, conversation }) : undefined,
	);
	const commit = useEffectEvent((before: Point | undefined, next: Point | null, wasSynced: boolean) => {
		if (!enabled || !conversation || synced !== wasSynced) return;
		save((list) => remember(list, { session, conversation }, before, next));
	});
	useLayoutEffect(() => {
		if (jump !== undefined || revealEntry !== undefined) {
			opened.current = true;
			interrupt.current?.();
		}
	}, [jump, revealEntry]);
	useLayoutEffect(() => {
		const scroll = list?.parentElement;
		if (!scroll || !list || !conversation) return;
		let cancel: (() => void) | undefined;
		if (ready && !opened.current) {
			opened.current = true;
			const point = enabled && current();
			if (point) cancel = restore(scroll, list, point);
		}
		if (!enabled && ready) return;
		const listeners = new AbortController();
		const options = { passive: true, signal: listeners.signal };
		const reading = gesture(
			current,
			() => (document.hidden ? undefined : measure(scroll, list)),
			(before, next) => commit(before, next, synced),
		);
		function stopRestore() {
			opened.current = true;
			cancel?.();
			cancel = undefined;
		}
		interrupt.current = () => {
			stopRestore();
			reading.discard();
		};
		function begin() {
			stopRestore();
			if (ready && enabled && !document.hidden && document.hasFocus()) reading.begin();
		}
		scroll.addEventListener("wheel", begin, options);
		scroll.addEventListener("touchmove", begin, options);
		scroll.addEventListener(
			"pointerdown",
			(event) => {
				stopRestore();
				if (event.target === scroll) begin();
			},
			options,
		);
		scroll.addEventListener(
			"keydown",
			(event) => {
				if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) begin();
			},
			options,
		);
		scroll.parentElement?.querySelector("[data-transcript-to-end]")?.addEventListener("click", begin, options);
		scroll.addEventListener("scroll", reading.moved, options);
		window.addEventListener("blur", reading.flush, options);
		document.addEventListener("visibilitychange", reading.discard, options);
		return () => {
			listeners.abort();
			cancel?.();
			interrupt.current = undefined;
			reading.flush();
		};
	}, [list, conversation, ready, enabled, synced]);
}
