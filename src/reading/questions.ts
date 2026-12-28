import { INPUT_ENTRY, inputAuthor, saidParts } from "@earendil-works/pi-roam/v1/harness";
import type { EntryRecord, TranscriptItem } from "@earendil-works/pi-roam/v1/web";
import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";

export type Question = {
	readonly id: NonNullable<TranscriptProps["revealEntry"]>;
	readonly title: string;
};

const limit = 150;
const graphemes =
	typeof Intl.Segmenter === "function" ? new Intl.Segmenter("en", { granularity: "grapheme" }) : undefined;

export function preview(text: string): string {
	const line = text.trim().replace(/\s+/gu, " ");
	if (line.length <= limit) return line;
	let title = "";
	let count = 0;
	for (const part of graphemes?.segment(line) ?? line) {
		if (count++ === limit) return `${title.trimEnd()}…`;
		title += typeof part === "string" ? part : part.segment;
	}
	return title;
}

// Only the harness's committed inputs. Neither a user-role message alone nor a plugin's own entry is enough.
export function questionOf(entry: EntryRecord): Question | undefined {
	if (entry.kind !== INPUT_ENTRY || entry.data == null) return;
	const author = inputAuthor(entry);
	if (author?.kind !== "person") return;
	const message = entry.model?.[0];
	if (message?.role !== "user" || !Array.isArray(message.content)) return;
	const parts = saidParts(message.content, entry);
	const text = parts.flatMap((part) => (part.type === "text" ? [part.text] : [])).join(" ");
	return {
		id: entry.id,
		title: preview(text),
	};
}

// Missing ranges within the loaded history take priority over extending it further back.
export function nextPage(items: readonly TranscriptItem[]) {
	return items.findLast((item) => item.kind === "gap") ?? (items[0]?.kind === "earlier" ? items[0] : undefined);
}
