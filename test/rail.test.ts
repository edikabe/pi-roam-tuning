import assert from "node:assert/strict";
import { test } from "node:test";
import { bool } from "@earendil-works/pi-roam/v1";
import { hasLeadingEmoji } from "../src/rail/emoji.ts";
import { sessionLabel } from "../src/rail/labels.ts";
import { hideLocks } from "../src/rail/locks.ts";
import { railMode } from "../src/rail/mode.ts";

import { dockPlacement, pinActions, pinDock, pinSizes } from "../src/rail/pin.ts";

test("Touch and hover use the same title column setting, independent of the chevron switch", () => {
	for (const alignSessions of [false, true])
		for (const showChevrons of [false, true]) {
			const options = { alignSessions, showChevrons };
			assert.deepEqual(railMode({ ...options, hover: false }), { align: alignSessions, arrows: "touch" });
			assert.deepEqual(railMode({ ...options, hover: true }), {
				align: alignSessions,
				arrows: showChevrons ? "fixed" : undefined,
			});
		}
});
test("The sidebar icon column takes the first complete emoji with or without a separator", () => {
	for (const prefix of ["🎛️", "🌊", "🚩", "❤️", "👨🏽‍💻", "👨‍👩‍👧‍👦", "🇫🇷", "1️⃣", "#️⃣", "🕹️"]) {
		for (const rest of ["", " Puttmare", "Tuning", "  🛠️ Suite"])
			assert.equal(hasLeadingEmoji(prefix + rest), true, prefix + rest);
	}
});
test("Text, punctuation, text presentation and emoji later in a title do not shift its first letter", () => {
	for (const title of [
		"",
		"Pangolin",
		"Réglages 🎛️",
		"1234",
		"3D Models",
		"#1",
		"*Notes",
		"© Edikabe",
		"❤ texte",
		"☀︎ Soleil",
		"🎮︎ Text",
		"⭐︎ Text",
		" 🎮 Games",
		"A️",
		"🏽",
	])
		assert.equal(hasLeadingEmoji(title), false, title);
});

test("A pin and its original row classify titles the same way, without copying names or IDs", () => {
	for (const item of [{ codingPinnedItem: "pin-1" }, { codingItemOf: "session" }]) {
		assert.equal(sessionLabel(item, "🎛️ Tuning de Pi Roam"), "emoji");
		assert.equal(sessionLabel(item, "Pangolin — Modification"), "plain");
		assert.equal(sessionLabel(item, "👨🏽‍💻Outils"), "emoji");
		assert.equal(sessionLabel(item, null), undefined);
	}
});
test("Never align projects, resources or unknown markup as conversations", () => {
	for (const item of [
		undefined,
		{},
		{ codingItemOf: "place" },
		{ codingItem: "other" },
		{ codingThing: "thing" },
		{ codingPinned: "group" },
	]) {
		assert.equal(sessionLabel(item, "🚀 Launch"), undefined);
	}
});

test("Grouped session columns extend to Pulse, bookmarks and archives without mistaking projects for sessions", () => {
	for (const row of [{ pulseRow: "p" }, { tuningBookmarkSession: "true" }, { codingArchivedRow: "a" }]) {
		assert.equal(sessionLabel(row, "🎛️ Tuning"), undefined);
		assert.equal(sessionLabel(row, "🎛️ Tuning", true), "emoji");
		assert.equal(sessionLabel(row, "Tuning", true), "plain");
		assert.equal(sessionLabel(row, null, true), undefined);
	}
	assert.equal(sessionLabel({ codingArchivedRow: "project" }, "🖨️ Workshop", true, true), undefined);
	assert.equal(sessionLabel({ tuningBookmark: "thing" }, "📦 Widget", true), undefined);
});

test("Sidebar locks stay visible until a local boolean opt-in", () => {
	assert.equal(hideLocks.initial, false);
	assert.deepEqual(hideLocks.stored, { version: 1, schema: bool() });
});

test("Actions and the shortcut dock default on, browser-local switches", () => {
	assert.equal(pinActions.initial, true);
	assert.equal(pinDock.initial, true);
	for (const slot of [pinActions, pinDock]) assert.deepEqual(slot.stored, { version: 1, schema: bool() });
});
test("Pinning leaves room for navigation with tall headers and short or hidden rails", () => {
	assert.deepEqual(pinSizes(800, 150, true), { top: 150, limit: 250 });
	assert.deepEqual(pinSizes(800, 0, true), { top: 0, limit: 266 });
	assert.deepEqual(pinSizes(800, 150, false), { top: 150, limit: 0 });
	assert.deepEqual(pinSizes(400, 137, true), { top: 137, limit: 0 });
	assert.deepEqual(pinSizes(400, 136, true), { top: 136, limit: 64 });
	assert.deepEqual(pinSizes(200, 150, false), { top: 0, limit: 0 });
	assert.deepEqual(pinSizes(0, 0, true), { top: 0, limit: 0 });
});

test("The dock joins the header only when both switches are on", () => {
	assert.deepEqual(dockPlacement(true, true), { header: true, sticky: false });
	assert.deepEqual(dockPlacement(false, true), { header: false, sticky: true });
	for (const actions of [true, false])
		assert.deepEqual(dockPlacement(actions, false), { header: false, sticky: false });
});
