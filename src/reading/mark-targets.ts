import type { EntryRecord } from "@earendil-works/pi-roam/v1/web";

export type MarkTarget = { id: EntryRecord["id"]; kind: "question" | "answer"; host: Element };

// A streaming row can keep its key (a timestamp), but only the row's own
// committed anchor, never its alias or the contents of a card, identifies it.
export function committedEntry(row: Element) {
	const anchor = row.getAttribute("data-scroll-anchor");
	if (!anchor?.startsWith("entry:")) return;
	const id = Number(anchor.slice(6));
	if (Number.isSafeInteger(id) && id > 0 && anchor === `entry:${id}`) return id as EntryRecord["id"];
}

function target(row: Element): MarkTarget | undefined {
	const id = committedEntry(row);
	const message = row.lastElementChild;
	if (id === undefined || !row.hasAttribute("data-row-key") || message?.tagName !== "ARTICLE") return;
	if (message.getAttribute("data-transcript-answer") === "final") {
		const foot = message.lastElementChild;
		const actions = foot?.firstElementChild;
		if (foot?.hasAttribute("data-transcript-answer-foot") && actions?.tagName === "DIV")
			return { id, kind: "answer", host: actions };
		return;
	}
	const sender = message.getAttribute("data-transcript-user");
	// Pi also renders an unknown plugin's model message as a person, without a time.
	if (sender !== "own" && !(sender === "person" && message.hasAttribute("data-time"))) return;
	if (message.hasAttribute("data-pending") || message.firstElementChild?.tagName !== "DIV") return;
	// Chat and queued messages have a footer. An input has just its bubble and our optional button.
	const marked = message.lastElementChild?.hasAttribute("data-tuning-mark");
	if (message.childElementCount !== (marked ? 2 : 1)) return;
	return { id, kind: "question", host: message };
}

export function markTargets(rows: Iterable<Element>): MarkTarget[] {
	const targets = new Map<number, MarkTarget>();
	for (const row of rows) {
		const mark = target(row);
		if (mark && !targets.has(mark.id)) targets.set(mark.id, mark);
	}
	return [...targets.values()];
}
