import { initial, type Settings, same } from "./profile.ts";

type Profile = Settings | null;
type Send = (value: Profile) => Promise<boolean>;
export type Status = "loading" | "offline" | "ready";
type View = { profile: Profile; status: Status; saving: boolean; failed: boolean };
const empty: View = { profile: null, status: "loading", saving: false, failed: false };

// One writer for a page. Only explicit user actions call send. In particular neither mounting a
// browser nor following a live preference can publish local settings back to the server.
export class ProfileStore {
	private view = empty;
	private confirmed: Profile = null;
	private send?: Send;
	private exclusive = false;
	private epoch = 0;
	private revision = 0;
	private listeners = new Set<() => void>();
	read = () => this.view;
	subscribe = (fn: () => void) => {
		this.listeners.add(fn);
		return () => {
			this.listeners.delete(fn);
		};
	};
	private show(next: View) {
		this.view = next;
		for (const notify of this.listeners) notify();
	}
	receive(profile: Profile, send: Send) {
		this.send = send;
		if (this.view.status === "ready" && same(this.confirmed, profile)) return;
		this.confirmed = profile;
		this.revision++;
		if (!this.view.saving) this.show({ profile, status: "ready", saving: false, failed: this.view.failed });
	}
	disconnect(status: "loading" | "offline" = "offline") {
		this.epoch++;
		this.send = undefined;
		this.show({ profile: this.confirmed, status, saving: false, failed: this.view.saving || this.view.failed });
	}
	clear() {
		this.epoch++;
		this.send = undefined;
		this.confirmed = null;
		this.show(empty);
	}
	// Initial upload, removal, reset and Assistant actions are exclusive. Refuse stale confirmations.
	async replace(expected: Profile, next: Profile) {
		if (
			!this.send ||
			this.view.saving ||
			!same(expected, this.confirmed) ||
			(!expected && (!next || same(initial, next)))
		)
			return false;
		return this.publish(next, false);
	}
	// Page controls may change quickly. Accumulate edits on the latest optimistic snapshot,
	// serializing writes so a slow previous request cannot win over a newer edit.
	edit<K extends keyof Settings>(key: K, value: Settings[K]) {
		const { profile, saving } = this.view;
		if (!this.send || !profile || (saving && this.exclusive) || same(profile[key], value)) return;
		const next = { ...profile, [key]: value };
		if (saving) this.show({ ...this.view, profile: next });
		else void this.publish(next, true);
	}
	private async publish(value: Profile, optimistic: boolean) {
		const epoch = this.epoch;
		this.exclusive = !optimistic;
		this.show({ ...this.view, profile: optimistic ? value : this.confirmed, saving: true, failed: false });
		for (;;) {
			const revision = this.revision;
			let ok = false;
			try {
				ok = (await this.send?.(value)) ?? false;
			} catch {
				ok = false;
			}
			if (epoch !== this.epoch) return false;
			// A concurrent live update won. Do not retry a queued snapshot over that newer value.
			const changed = revision !== this.revision && !same(value, this.confirmed);
			if (!ok || changed) {
				this.show({ ...this.view, profile: this.confirmed, saving: false, failed: true });
				return false;
			}
			this.confirmed = value;
			if (!optimistic || same(this.view.profile, value)) {
				this.show({ status: "ready", profile: value, saving: false, failed: false });
				return true;
			}
			value = this.view.profile;
		}
	}
}
