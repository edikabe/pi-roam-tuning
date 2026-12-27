import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { useAction, useHeld, useHost, useMe, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { slots } from "./local.ts";
import { decodeProfile, profile, type Settings } from "./profile.ts";
import { ProfileStore } from "./store.ts";

// One connection per signed-in page, not one per editor or sidebar row.
const pages = new WeakMap<object, ProfileStore>();
function useStore() {
	const host = useHost();
	let store = pages.get(host);
	if (!store) {
		store = new ProfileStore();
		pages.set(host, store);
	}
	return store;
}
export function ProfileConnection() {
	const store = useStore();
	const me = useMe();
	const person = me?.kind === "person" ? me.person : undefined;
	const hold = useHeld(MyPreferences, person ? { key: profile.name } : undefined, ["current"]);
	const held = hold.kind === "ready" ? hold.held : undefined;
	const current = held?.data.current;
	const { overlap } = useAction(held);
	const pending = hold.kind === "loading";
	useLayoutEffect(() => {
		if (person) return () => store.clear();
	}, [store, person]);
	useLayoutEffect(() => {
		const value = decodeProfile(current);
		if (!held || value === undefined) {
			store.disconnect(pending ? "loading" : "offline");
			return;
		}
		store.receive(value, async (next) => {
			const result = await overlap((ctx) => held.plain.set({ version: profile.version, value: next }, ctx));
			return result.kind === "done";
		});
	}, [store, held, current, overlap, pending]);
	return null;
}
export function useAccount() {
	const store = useStore();
	const view = useSyncExternalStore(store.subscribe, store.read);
	return { store, ...view };
}
// Keep old stored slots intact as independent local settings. Never blend null (automatic dock)
// or an empty array (no shortcuts) with an old device value.
export function useSetting<K extends keyof Settings>(key: K) {
	const [local, set] = usePageSlot(slots[key]);
	// Every visible folder row subscribes here. Unrelated controls and network status
	// changes should not repaint the entire rail. No saved field is undefined.
	const store = useStore();
	const value = useSyncExternalStore(store.subscribe, () => store.read().profile?.[key]);
	function update(change: Settings[K] | ((prev: Settings[K]) => Settings[K])) {
		const now = store.read();
		if (now.status !== "ready" || !!now.profile !== (value !== undefined)) return;
		if (now.profile) store.edit(key, typeof change === "function" ? change(now.profile[key]) : change);
		else if (!now.saving) set(change);
	}
	return [value === undefined ? local : value, update] as const;
}
