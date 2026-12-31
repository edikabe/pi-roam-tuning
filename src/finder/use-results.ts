import { type KeyboardEvent, useEffect, useId, useState } from "react";
import type { Entry } from "./catalog.ts";
import { moveResult } from "./keyboard.ts";

// Keep the input focused so typing, selection and IME composition remain native.
export function useResults(items: Entry[], choose: (item: Entry) => void, clear: (() => void) | undefined) {
	const id = useId();
	const [target, setTarget] = useState<string>();
	const index = items.findIndex((item) => item.target === target);
	const active = index < 0 ? undefined : `${id}-${index}`;
	useEffect(() => {
		if (active) document.getElementById(active)?.scrollIntoView({ block: "nearest" });
	}, [active]);
	function reset() {
		setTarget(undefined);
	}
	function keyDown(event: KeyboardEvent<HTMLInputElement>) {
		const { key } = event;
		if (event.nativeEvent.isComposing || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
		if (key === "Escape" && clear) {
			reset();
			clear();
		} else if (items.length && (key === "ArrowDown" || key === "ArrowUp"))
			setTarget(items[moveResult(index, items.length, key)].target);
		else if (items.length && key === "Enter") {
			reset();
			choose(items[Math.max(0, index)]);
		} else return;
		event.preventDefault();
		event.stopPropagation();
	}
	return {
		id,
		reset,
		input: {
			role: "combobox" as const,
			"aria-autocomplete": "list" as const,
			"aria-expanded": items.length > 0,
			"aria-controls": items.length ? id : undefined,
			"aria-activedescendant": active,
			onBlur: reset,
			onKeyDown: keyDown,
		},
		option: (item: Entry) => ({
			id: `${id}-${items.indexOf(item)}`,
			role: "option" as const,
			"aria-selected": item.target === target,
		}),
	};
}
