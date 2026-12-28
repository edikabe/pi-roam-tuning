import { hasIndex, type Reading } from "./options.ts";
import type { Question } from "./questions.ts";

export function enabled(options: Reading) {
	return (
		options.resume === true || hasIndex(options) || options.times !== "native" || options.zen || options.breadcrumbs
	);
}
export function searchText(value: string, locale: string | undefined) {
	return value.toLocaleLowerCase(locale).normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/gu, " ").trim();
}
export type IndexItem = { id: number; title: string };
export function matches(questions: readonly IndexItem[], search: string, locale: string | undefined) {
	const query = searchText(search, locale);
	return questions.flatMap((question, index) =>
		!query || searchText(question.title, locale).includes(query) ? [{ question, index }] : [],
	);
}
// Do not use a page index as the identity of a question. History may grow on either side.
export function position(questions: readonly Question[], id: number | undefined) {
	const index = questions.findIndex((q) => q.id === id);
	return index < 0 ? questions.length - 1 : index;
}
export function locate(questions: readonly Question[], entry: number) {
	return questions.findLast((q) => q.id <= entry)?.id;
}
// The top of a long answer belongs to the prompt just above it. At the end, a
// short last exchange often never reaches the top of the scrollport.
export function atViewport<T>(rows: readonly T[], height: number, end: boolean, top: (row: T) => number) {
	if (!rows.length || height <= 0) return undefined;
	if (end) return rows.at(-1);
	// The native rows stay in chronological order even on a reversed scroller.
	// Binary search avoids measuring every prompt in a long discussion per frame.
	let lo = 0,
		hi = rows.length;
	const limit = Math.min(height / 4, 96);
	while (lo + 1 < hi) {
		const middle = Math.floor((lo + hi) / 2);
		if (top(rows[middle]) <= limit) lo = middle;
		else hi = middle;
	}
	return rows[lo];
}
