import { useAccount } from "../sync/connection.ts";
import { useLocalHandles, useLocalSettings } from "../sync/local.ts";
import type { Settings } from "./plan.ts";
import { mergeChanges, write } from "./transaction.ts";

export function useSettings() {
	const handles = useLocalHandles();
	const { store, profile, status, saving } = useAccount();
	const local = useLocalSettings();
	const saved = profile ?? local;
	async function commit(before: Settings, after: Settings) {
		const now = store.read();
		if (now.status !== "ready" || now.saving || !!profile !== !!now.profile) return "conflict";
		if (now.profile) {
			const next = mergeChanges(now.profile, before, after);
			if (!next) return "conflict";
			return (await store.replace(now.profile, next)) ? "saved" : "failed";
		}
		return write(handles, before, after);
	}
	return { saved, commit, synced: !!profile, busy: status !== "ready" || saving };
}
