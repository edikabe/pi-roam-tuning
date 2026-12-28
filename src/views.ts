import type { Writable } from "@earendil-works/pi-roam/v1";
import type { componentOf } from "@earendil-works/pi-roam/v1/web";
export type ViewEntry = ReturnType<typeof componentOf>;
export type ViewSlot = Pick<Writable<readonly ViewEntry[]>, "set">;
// One Components contribution per facet. Withdrawing either optional replacement
// must not unmount the other or erase its state.
export function viewSlots(out: ViewSlot) {
	let rail: readonly ViewEntry[] = [];
	let transcript: readonly ViewEntry[] = [];
	const publish = () => out.set([...rail, ...transcript]);
	return {
		rail: {
			set(value) {
				rail = value;
				publish();
			},
		},
		transcript: {
			set(value) {
				transcript = value;
				publish();
			},
		},
	} satisfies Record<"rail" | "transcript", ViewSlot>;
}
