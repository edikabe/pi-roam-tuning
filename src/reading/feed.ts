import { type Context, isChordError, withAbortSignal } from "@earendil-works/pi-roam/v1";
import { AgentConversation } from "@earendil-works/pi-roam/v1/sessions";
import {
	type Access,
	type Action,
	ConversationTranscript,
	type ConversationView,
	type EntryRecord,
	type TranscriptItem,
	useAction,
	useHeld,
} from "@earendil-works/pi-roam/v1/web";
import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useState } from "react";
import { type Lookup, readMarks } from "./mark-titles.ts";
import { nextPage, type Question, questionOf } from "./questions.ts";

type Reader = Pick<Access<typeof AgentConversation, "read">, "view" | "entries">;
type Index = {
	lookup?: Lookup;
	questions: readonly Question[];
	more: boolean;
	loading: boolean;
	failed: boolean;
	load: () => void;
};
const empty: Index = { questions: [], more: false, loading: false, failed: false, load: () => {} };
const waiting = { ...empty, loading: true };

// Keep only entry identities for Durable's gap and overlap handling, never tool payloads, mention expansions or live docs.
function history(reader: Reader) {
	const questions = new Map<Question["id"], Question>();
	function record(entry: EntryRecord): EntryRecord {
		const { id, kind, conversationId } = entry;
		if (!questions.has(id)) {
			const question = questionOf(entry);
			if (question) questions.set(id, question);
		}
		return { id, kind, conversationId };
	}
	const transcript = new ConversationTranscript(
		async (query, limit, ctx) => {
			const { minEntryId, maxEntryId, order } = query;
			const page = await reader.entries(
				{
					...(minEntryId === undefined ? {} : { minEntry: minEntryId }),
					...(maxEntryId === undefined ? {} : { maxEntry: maxEntryId }),
					order,
					limit,
				},
				ctx,
			);
			// AgentConversation always answers oldest first. Durable expects the requested order.
			const items = (page.items as EntryRecord[]).map(record);
			return { items: order === "descending" ? items.reverse() : items, ...(page.more ? { next: {} } : {}) };
		},
		{ pageSize: 100 },
	);
	let window: ConversationView | undefined;
	let items: readonly TranscriptItem[] = [];
	return {
		merge(view: ConversationView) {
			// Committed entries are immutable. Streaming changes only docs, even on a fresh copy of the window.
			if (window && window.before === view.before && window.entries.at(-1)?.id === view.entries.at(-1)?.id)
				return false;
			window = { conversation: view.conversation, before: view.before, entries: view.entries.map(record), docs: {} };
			const previous = items;
			items = transcript.merge(window).items;
			return previous !== items;
		},
		snapshot() {
			const ordered: Question[] = [];
			for (const item of items) {
				const question = item.kind === "entry" && questions.get(item.entry.id);
				if (question) ordered.push(question);
			}
			return { questions: ordered, more: nextPage(items) !== undefined };
		},
		async load(ctx: Context) {
			const next = nextPage(items);
			if (next?.kind === "gap") await transcript.fillGap(next, ctx);
			else if (next) await transcript.loadEarlier(ctx);
			// A newer live window can arrive while a page is resolving.
			items = transcript.merge(window!).items;
		},
	};
}

// One disposable watch per Read grant. Only an explicit load asks for a page, including after a failure.
export function followQuestions(reader: Reader, run: Action["overlap"], publish: (index: Index) => void) {
	const abort = new AbortController();
	const { signal } = abort;
	let watch: Awaited<ReturnType<Reader["view"]["watch"]>> | undefined;
	let current: ReturnType<typeof history> | undefined;
	let state = waiting;
	function show(next: Index) {
		state = next;
		publish(next);
	}
	function reset(next: Index) {
		current = undefined;
		show(next);
	}
	const lookup: Lookup = async (refs, menu) => {
		const target = current;
		if (!target || signal.aborted || menu.aborted) return;
		const combined = AbortSignal.any([signal, menu]);
		const result = await run(async (ctx) => {
			try {
				return await readMarks(reader, refs, combined, ctx);
			} catch (error) {
				if (!isChordError(error, "forbidden")) throw error;
				if (!combined.aborted && current === target) reset(empty);
			}
		});
		if (result.kind === "done" && !combined.aborted && target === current) return result.value;
	};
	function receive(value: unknown) {
		if (value == null) return reset(waiting);
		const first = !current;
		current ??= history(reader);
		if (!current.merge(value as ConversationView) && !first) return;
		const next = current.snapshot();
		// The index can only grow during one watch. Tool commits need not repaint an unchanged list.
		if (!first && next.questions.length === state.questions.length && next.more === state.more) return;
		show({ ...next, lookup, load, loading: !first && state.loading, failed: !first && state.failed && next.more });
	}
	function load() {
		const target = current;
		if (signal.aborted || !target || !state.more || state.loading) return;
		show({ ...state, loading: true, failed: false });
		void run(async (ctx) => {
			try {
				await target.load(withAbortSignal(signal, ctx));
			} catch (error) {
				if (!isChordError(error, "forbidden")) throw error;
				if (!signal.aborted && target === current) reset(empty);
			}
		}).then((result) => {
			if (signal.aborted || target !== current) return;
			show({ ...target.snapshot(), lookup, load, loading: false, failed: result.kind === "failed" });
		});
	}
	function retry() {
		if (signal.aborted || !state.failed || current) return;
		void watch?.stop();
		watch = undefined;
		show(waiting);
		void start();
	}
	async function start() {
		const result = await run((ctx) => reader.view.watch(withAbortSignal(signal, ctx)));
		const failed = { ...empty, failed: true, load: retry };
		if (result.kind === "failed") {
			if (!signal.aborted) reset(failed);
			return;
		}
		const handle = result.value;
		if (signal.aborted) {
			void handle.stop();
			return;
		}
		watch = handle;
		receive(handle.value);
		handle.start(async (call) => {
			if (signal.aborted || handle !== watch) return;
			if (call.kind === "value") receive(call.value);
			else reset(failed);
		});
	}
	void start();
	return () => {
		abort.abort();
		void watch?.stop();
		current = undefined;
	};
}

export function useQuestions({ session, conversation }: TranscriptProps, enabled: boolean): Index {
	const params = enabled && conversation !== undefined ? { session, conversation } : undefined;
	// No subscribed state members here: following view through React would repaint on each token.
	const hold = useHeld(AgentConversation, params, []);
	const held = hold.kind === "ready" ? hold.held : undefined;
	const { overlap } = useAction(held);
	const action = useEffectEvent(() => overlap);
	const [value, set] = useState<{ owner: typeof held; index: Index }>();
	useEffect(() => {
		if (!held?.can.read) {
			set(undefined);
			return;
		}
		return followQuestions(held.can.read, action(), (index) => set({ owner: held, index }));
	}, [held]);
	if (!enabled) return empty;
	if (hold.kind === "loading") return waiting;
	if (!held?.can.read) return empty;
	return value?.owner === held ? value.index : waiting;
}
