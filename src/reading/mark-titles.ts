import { type Context, withAbortSignal } from "@earendil-works/pi-roam/v1";
import { conversationId } from "@earendil-works/pi-roam/v1/harness";
import type { AgentConversation } from "@earendil-works/pi-roam/v1/sessions";
import type { Access, EntryRecord } from "@earendil-works/pi-roam/v1/web";
import type { Bookmark } from "./bookmarks.ts";
import { searchText } from "./navigation.ts";
import { preview, questionOf } from "./questions.ts";

export type MarkItem = { id: number; kind: Bookmark["kind"]; title: string | undefined };
export type Lookup = (marks: readonly Bookmark[], signal: AbortSignal) => Promise<MarkItem[] | undefined>;

// Only the public part of a human input or a final answer. A stored reference
// cannot turn a tool, a subagent input or private thinking into an excerpt.
export function markTitle(ref: Bookmark, entry: EntryRecord | undefined) {
	if (!entry || entry.id !== ref.id || entry.conversationId !== conversationId(ref.conversation)) return;
	if (ref.kind === "question") return questionOf(entry)?.title;
	const message = entry.model?.[0];
	if (
		entry.kind !== "pi.assistant" ||
		message?.role !== "assistant" ||
		!Array.isArray(message.content) ||
		message.content.some((p) => p.type === "toolCall")
	)
		return;
	const text = message.content.flatMap((p) => (p.type === "text" ? [p.text] : [])).join(" ");
	return preview(text) || undefined;
}

// Fetch only marked entries under the current Read grant, including entries
// outside the loaded question pages. Never persist or cache the excerpts.
export async function readMarks(
	reader: Pick<Access<typeof AgentConversation, "read">, "entries">,
	refs: readonly Bookmark[],
	signal: AbortSignal,
	ctx: Context,
) {
	const items: MarkItem[] = [];
	const request = withAbortSignal(signal, ctx);
	for (let i = 0; i < refs.length; i += 4) {
		if (signal.aborted) return;
		const page = await Promise.all(
			refs.slice(i, i + 4).map(async (ref) => {
				const { id, kind } = ref;
				const { items } = await reader.entries({ minEntry: id, maxEntry: id, limit: 1 }, request);
				return { id, kind, title: markTitle(ref, items[0] as EntryRecord | undefined) };
			}),
		);
		items.push(...page);
	}
	return signal.aborted ? undefined : items;
}
export function findMarks(items: readonly MarkItem[], query: string, locale: string | undefined) {
	const text = searchText(query, locale);
	return text ? items.filter((item) => item.title && searchText(item.title, locale).includes(text)) : items;
}
