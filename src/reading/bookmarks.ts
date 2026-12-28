import { int, obj, oneOf, SessionId, type Static } from "@earendil-works/pi-roam/v1";
import { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";

export const bookmarkSchema = obj({
	session: SessionId,
	conversation: ConversationKey,
	id: int<EntryRecord["id"]>({ min: 1, max: Number.MAX_SAFE_INTEGER }),
	kind: oneOf("question", "answer"),
});
export type Bookmark = Static<typeof bookmarkSchema>;

// Kind describes the entry; it is not part of its identity. Never persist a caller's extra fields.
export function changeBookmark(list: Bookmark[], item: Bookmark, add: boolean): Bookmark[] {
	const { session, conversation, id, kind } = item;
	const others = list.filter((b) => b.session !== session || b.conversation !== conversation || b.id !== id);
	const matches = list.length - others.length;
	if (!add) return matches === 0 ? list : others;
	if (matches === 1) return list;
	others.push({ session, conversation, id, kind });
	return others;
}

export function forConversation(list: readonly Bookmark[], session: string, conversation: string): Bookmark[] {
	const entries = new Map<Bookmark["id"], Bookmark>();
	for (const item of list) {
		if (item.session === session && item.conversation === conversation && !entries.has(item.id))
			entries.set(item.id, item);
	}
	return [...entries.values()].sort((a, b) => a.id - b.id);
}
