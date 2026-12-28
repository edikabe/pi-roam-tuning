import { arr, int, obj, SessionId, type Static } from "@earendil-works/pi-roam/v1";
import { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";

// A fraction of the committed row, not a device's pixel offset. No text or timestamps.
const scale = 10000;
export const capacity = 100;
const position = obj({
	session: SessionId,
	conversation: ConversationKey,
	id: int<EntryRecord["id"]>({ min: 1, max: Number.MAX_SAFE_INTEGER }),
	progress: int({ min: 0, max: scale }),
});
export const positionsSchema = arr(position, { max: capacity });
export type Position = Static<typeof position>;
export type Thread = Pick<Position, "session" | "conversation">;
export type Point = Pick<Position, "id" | "progress">;

export function progress(offset: number, height: number) {
	return Math.round(scale * Math.max(0, Math.min(1, offset / height)));
}
export function offset(point: Point, height: number) {
	return (height * point.progress) / scale;
}
function belongs(item: Position, thread: Thread) {
	return item.session === thread.session && item.conversation === thread.conversation;
}
export function savedPosition(list: Position[], thread: Thread) {
	return list.find((item) => belongs(item, thread));
}
function equal(a?: Point, b?: Point) {
	return a?.id === b?.id && a?.progress === b?.progress;
}
// Absence means "follow the end". A delayed scroll must not overwrite progress
// received from a different device since this gesture began.
export function remember(list: Position[], thread: Thread, before: Point | undefined, next: Point | null) {
	const current = savedPosition(list, thread);
	if (!equal(current, before) || equal(current, next ?? undefined)) return list;
	const others = list.filter((item) => !belongs(item, thread));
	if (!next) return others;
	const { session, conversation } = thread;
	return [{ session, conversation, id: next.id, progress: next.progress }, ...others.slice(0, capacity - 1)];
}
