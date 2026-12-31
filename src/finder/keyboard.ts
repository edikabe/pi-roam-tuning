// A fresh search has no active row. The first arrow starts at the corresponding end.
export function moveResult(current: number, count: number, direction: "ArrowDown" | "ArrowUp") {
	if (count <= 0) return -1;
	if (current < 0 || current >= count) return direction === "ArrowDown" ? 0 : count - 1;
	return (current + (direction === "ArrowDown" ? 1 : -1) + count) % count;
}
