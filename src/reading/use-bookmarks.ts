import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useMemo } from "react";
import { useAccount, useSetting } from "../sync/connection.ts";
import { type Bookmark, changeBookmark, forConversation } from "./bookmarks.ts";
import type { Lookup } from "./mark-titles.ts";

// Keep the portal buttons and the index on the same personal snapshot.
export function useBookmarks(source: TranscriptProps, lookup: Lookup | undefined, jump: (id: Bookmark["id"]) => void) {
	const [bookmarks, save] = useSetting("bookmarks");
	const { status, saving } = useAccount();
	const { session, conversation } = source;
	const canMark = !!lookup;
	const refs = useMemo(
		() => (canMark && conversation ? forConversation(bookmarks, session, conversation) : []),
		[bookmarks, canMark, session, conversation],
	);
	const saved = useMemo(() => new Set<number>(refs.map((item) => item.id)), [refs]);
	const loadMarks = useMemo(
		() => (lookup && refs.length ? (signal: AbortSignal) => lookup(refs, signal) : undefined),
		[lookup, refs],
	);
	const disabled = status !== "ready" || saving;
	function toggle(id: Bookmark["id"], kind: Bookmark["kind"], add: boolean) {
		if (!conversation || !canMark || disabled) return;
		save((list) => changeBookmark(list, { session, conversation, id, kind }, add));
	}
	function jumpToMark(id: number) {
		const item = refs.find((mark) => mark.id === id);
		if (!item) return;
		jump(item.id);
	}
	function remove(id: number) {
		const item = refs.find((mark) => mark.id === id);
		if (item) toggle(item.id, item.kind, false);
	}
	const marks = loadMarks ? { load: loadMarks, jump: jumpToMark, ...(disabled ? {} : { remove }) } : undefined;

	return { marks, buttons: canMark ? { saved, toggle, disabled } : undefined };
}
