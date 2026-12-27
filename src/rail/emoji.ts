// A leading emoji is part of the native title. Never split the text or copy the name.
// Segment only plausible first characters, so ordinary titles and numeric prefixes cost little.
const plausible = /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|[#*0-9]\uFE0F?\u20E3)/u;
const graphemes =
	typeof Intl.Segmenter === "function" ? new Intl.Segmenter("en", { granularity: "grapheme" }) : undefined;
export function hasLeadingEmoji(text: string) {
	if (!graphemes || !plausible.test(text)) return false;
	const first = graphemes.segment(text)[Symbol.iterator]().next().value?.segment;
	if (!first || first.includes("\uFE0E") || /^\p{Emoji_Modifier}$/u.test(first)) return false;
	return /\p{Emoji_Presentation}|\uFE0F|\u20E3/u.test(first);
}
