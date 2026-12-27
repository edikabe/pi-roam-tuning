// Hover changes disclosure behavior, not which conversations get a title column.
export function railMode({
	alignSessions,
	showChevrons,
	hover,
}: {
	alignSessions: boolean;
	showChevrons: boolean;
	hover: boolean;
}) {
	return { align: alignSessions, arrows: !hover ? "touch" : showChevrons ? "fixed" : undefined } as const;
}
