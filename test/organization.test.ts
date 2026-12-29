import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkValue, epochOf, type KindName, kindNameOf } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { CheckIcon, InboxIcon } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { clockWidth } from "../src/organization/clock.ts";
import { collapsed, recent } from "../src/organization/device.ts";
import { archiveCount, asFavorite, divide, resolveFavorite, size } from "../src/organization/model.ts";
import {
	changeFavorite,
	indentation,
	indentPixels,
	move,
	native,
	ordered,
	sections,
	showBubbles,
	toggle,
	visit,
} from "../src/organization/options.ts";
import { changeUnread, manualUnread, unreadActions, unreadIds } from "../src/rail/unread.ts";
import { markedRow } from "../src/rail/unread-labels.ts";
import { decodeProfile, initial } from "../src/sync/profile.ts";
import { Sample } from "./fixture/contract.ts";
import { Space } from "./space-fixture/contract.ts";

const workspace = ids.workspace("studio");
const thing = ids.thing("sample");
const resource = {
	kind: "thing",
	thing,
	workspace,
	thingKind: Sample.name,
	name: "Studio",
	from: null,
	letIn: true,
	shares: false,
	places: false,
	fixed: false,
	kept: false,
	hidden: false,
	path: [workspace],
} as const satisfies RailRow;
function row(id: string, workspaceKind: KindName) {
	const workspace = ids.workspace(id);
	return {
		kind: "workspace",
		workspaceKind,
		workspace,
		path: [workspace],
		name: "Studio",
		presence: { kind: "present", touchedAt: epochOf(0), attention: "none", summary: null, marks: {} },
		access: undefined,
	} as const satisfies RailRow;
}
const project = row("studio", Project.name);
const space = row("space", Space.name);
const session = row("session", SessionWorkspace.name);

test("Native and no history by default; order is stable, complete and reorderable in either direction", () => {
	assert.ok(!native.grouped && native.hidden.includes("recent"));
	assert.deepEqual(ordered([]), sections);
	assert.deepEqual(ordered(["spaces", "spaces"]), [
		"spaces",
		"favorites",
		"recent",
		"sessions",
		"projects",
		"resources",
	]);
	assert.deepEqual(move(native.order, "spaces", "projects"), move(native.order, "projects", "spaces"));
	assert.deepEqual(move(native.order, "spaces", "spaces"), sections);
	assert.deepEqual(move(move(native.order, "favorites", "resources"), "favorites", "recent"), sections);
	assert.deepEqual(toggle(toggle(native.hidden, "recent"), "recent"), ["recent"]);
	assert.deepEqual(toggle(["projects", "spaces", "projects"], "projects"), ["spaces"]);
});
test("The current level keeps its order, unknown folders and inert branches; only visible pins move", () => {
	const kind = kindNameOf("other.folders.folder");
	assert.ok(kind);
	const other = row("other", kind);
	const pin = row("pin", SessionWorkspace.name);
	const unpaged = row("page2", SessionWorkspace.name);
	const inert = { ...space, presence: { kind: "inert" } } as const;
	const divided = divide(
		{ sessions: [session, pin, unpaged], places: [project, inert, other] },
		new Set([pin.workspace]),
	);
	assert.deepEqual(divided, { projects: [project], spaces: [inert], other: [other], sessions: [session, unpaged] });
	assert.equal(asFavorite(other), undefined);
	assert.equal(asFavorite(inert), undefined);
});
test("A favorite stores an ID only and refuses hidden, management-only or inherited resources", () => {
	for (const place of [project, space, session])
		assert.deepEqual(asFavorite(place), { type: "workspace", id: place.workspace });
	for (const row of [
		{ ...resource, letIn: false },
		{ ...resource, hidden: true },
		{ ...resource, from: workspace },
	])
		assert.equal(asFavorite(row), undefined);
	const entry = asFavorite(resource);
	assert.ok(entry);
	assert.deepEqual(entry, { type: "thing", id: thing });
	const saved = changeFavorite([{ type: "workspace", id: workspace }], entry, true);
	assert.equal(changeFavorite(saved, entry, true), saved);
	assert.deepEqual(changeFavorite(saved, { ...entry }, false), [{ type: "workspace", id: workspace }]);
});
test("Bookmarks follow current access, current names, moves and all three resource modes", () => {
	const saved = { type: "workspace", id: workspace } as const;
	const link = { type: "thing", id: thing } as const;
	const place = { workspace, kind: Project.name, name: "After", present: false };
	const targets = {
		workspaces: new Map([[workspace, place]]),
		things: new Map([[thing, { thing, workspace: space.workspace, kind: Sample.name, name: "Now" }]]),
	};
	assert.equal(
		resolveFavorite(saved, targets, "all", () => true),
		undefined,
	);
	place.present = true;
	assert.equal(resolveFavorite(saved, targets, "all", () => true)?.name, "After");
	assert.equal(
		resolveFavorite(saved, targets, "all", () => true, true),
		undefined,
	);
	assert.equal(
		resolveFavorite(link, targets, "none", () => true),
		undefined,
	);
	assert.equal(
		resolveFavorite(link, targets, "content", () => false),
		undefined,
	);
	assert.equal(resolveFavorite(link, targets, "content", () => true)?.target.workspace, space.workspace);
	assert.equal(resolveFavorite(link, targets, "all", () => false)?.name, "Now");
	targets.things.clear();
	targets.workspaces.clear();
	assert.equal(
		resolveFavorite(link, targets, "all", () => true),
		undefined,
	);
	assert.equal(
		resolveFavorite(saved, targets, "all", () => true),
		undefined,
	);
});
test("Resources count items, not their groups, and exclude management entries in content mode", () => {
	const group = { kind: "kind", key: "test", title: "Test", icon: () => null } as const;
	const ready = {
		kind: "ready",
		content: [resource],
		above: [],
		aboveCount: 3,
		hidden: [resource],
		here: [{ group, rows: [resource, resource] }],
	} as const;
	assert.equal(size(ready, false), 1);
	assert.equal(size(ready, true), 7);
});
test("History is most recent first, bounded and deduplicated; folds and visits are device records", () => {
	const values = Array.from({ length: 6 }, (_, i) => ids.workspace(`item-${i}`));
	const history = values.reduce(visit, []);
	assert.deepEqual(history, values.slice(1).reverse());
	assert.equal(visit(history, history[0]), history);
	assert.deepEqual(visit(history, history[3]), [values[2], values[5], values[4], values[3], values[1]]);
	assert.ok(recent.stored?.schema && collapsed.stored?.schema);
	assert.equal(checkValue(recent.stored.schema, history), undefined);
	assert.ok(checkValue(recent.stored.schema, values));
	assert.ok(checkValue(collapsed.stored.schema, Array(501).fill("projects")));
});
test("Old v1 profiles stay unchanged; invalid sections, URLs, history and fold data are rejected", () => {
	const { organization, favorites, ...old } = initial;
	const read = (value: unknown) => decodeProfile({ version: 1, value });
	assert.deepEqual(read(old), initial);
	assert.ok(!("organization" in old));
	assert.deepEqual(favorites, []);
	const current = {
		...old,
		organization: { ...organization, grouped: true },
		favorites: [{ type: "workspace", id: workspace }],
	};
	assert.deepEqual(read(current), current);
	for (const change of [
		{ recent: [workspace] },
		{ collapsed: ["recent"] },
		{ favorites: [{ type: "thing", id: thing, url: "private" }] },
		{ organization: { ...organization, order: ["missing"] } },
	])
		assert.equal(read({ ...current, ...change }), undefined);
});

// The disclosure must consume no horizontal space in the row's label column.
test("Grouped titles keep the shared inset at any depth and use the same bold weight as the preview", () => {
	const css = readFileSync(new URL("../src/organization/tree.module.css", import.meta.url), "utf8");
	const preview = readFileSync(new URL("../src/organization/editor.module.css", import.meta.url), "utf8");
	const arrow = css.match(/\.tree \.fold > svg[^{]*\{([^}]+)\}/)?.[1];
	const width = arrow?.match(/width:\s*([^;]+);/)?.[1];
	assert.ok(width && arrow?.includes(`margin-inline-start: -${width};`));
	assert.match(css, /\.tree \.fold\s*\{[^}]*column-gap: 0;[^}]*--rail-row-start[^}]*--rail-depth/);
	for (const [sheet, selector] of [
		[css, ".fold > [data-coding-group-name]"],
		[preview, ".sample button"],
	] as const) {
		const bold = sheet
			.split("}")
			.some((rule) => rule.split("{")[0].includes(selector) && rule.includes("font-weight: 700;"));
		assert.ok(bold, selector);
	}
});

test("Access marks use the widest intrinsic time, rounding up and shrinking after a fold or language change", () => {
	const times = new Map([
		["first", 18.5],
		["second", 24],
		["third", 57.125],
	]);
	assert.equal(clockWidth(times.values()), 58);
	times.set("third", 21);
	assert.equal(clockWidth(times.values()), 24);
	times.delete("second");
	assert.equal(clockWidth(times.values()), 21);
	assert.equal(clockWidth([Number.POSITIVE_INFINITY, Number.NaN, 0, -1]), 0);
	assert.equal(clockWidth([]), 0);
});

test("The decorative bubble defaults on only for grouped, aligned titles and can be disabled independently in v1", () => {
	const { bubbles, ...legacy } = native;
	assert.equal(bubbles, true);
	assert.equal(showBubbles(native, true), false);
	const grouped = { ...legacy, grouped: true };
	for (const options of [grouped, { ...grouped, bubbles: true }, { ...grouped, bubbles: false }]) {
		assert.equal(showBubbles(options, false), false);
		assert.equal(showBubbles(options, true), !("bubbles" in options) || options.bubbles);
		const value = { ...initial, organization: options };
		assert.deepEqual(decodeProfile({ version: 1, value }), value);
	}
	assert.equal(
		decodeProfile({ version: 1, value: { ...initial, organization: { ...grouped, bubbles: 1 } } }),
		undefined,
	);
});

test("Grouped column styles keep disclosure space, numeric badge floors and a non-interactive plain-title icon", () => {
	const css = readFileSync(new URL("../src/organization/columns.module.css", import.meta.url), "utf8");
	assert.match(css, /--rail-row-start: calc\(var\(--rail-row-end\) \+ 1rem\)/);
	assert.match(css, /min-inline-size: calc\(2ch \+ 0\.8rem\)/);
	assert.match(css, /font-variant-numeric: tabular-nums;\s*text-align: center;/);
	assert.match(css, /\[data-tuning-session-label="plain"\]::before\s*\{[^}]*pointer-events: none;/);
	assert.match(css, /\[data-coding-access\] \+ span\s*\{\s*--tuning-time-space: max\(.*--tuning-clock/);
	assert.match(css, /margin-inline-start: calc\(var\(--tuning-time-space\) - var\(--semantic-dimension-size-icon\)\)/);
	assert.match(css, /margin-inline-start: 0\.25rem;/);
	assert.match(css, /a\[data-coding-thing\] \+ span > span\s*\{\s*min-inline-size: 0;/);
});

test("The archive count only describes the reader’s available page, never fetches more and keeps the lower bound visible", () => {
	const page = (n: number, moreAfter = false) =>
		({
			kind: "ready",
			rows: Array.from({ length: n }),
			moreAfter,
			more: async () => assert.fail("Do not fetch additional archive pages for a count"),
		}) as const;
	assert.equal(archiveCount(page(0), "fr"), "0");
	assert.equal(archiveCount(page(0, true), "en"), undefined);
	assert.equal(archiveCount(page(1000), "en"), "1,000");
	assert.equal(archiveCount(page(1000, true), "fr"), "1 000+");
	assert.equal(archiveCount({ kind: "loading" }), undefined);
	assert.equal(archiveCount({ kind: "unavailable", why: undefined }), undefined);
	assert.equal(archiveCount({ kind: "failed", error: "private" }), undefined);
});

test("Grouped profiles accept only integer pixel steps, keep older layouts intact and separate the top-level inset", () => {
	const { indent, insetFolders, ...legacy } = native;
	assert.equal(indent, indentation.initial);
	assert.equal(insetFolders, true);
	assert.equal(indentPixels(legacy), 16);
	const read = (organization: unknown) => decodeProfile({ version: 1, value: { ...initial, organization } });
	assert.deepEqual(read(legacy)?.organization, legacy);
	for (const px of [8, 11, 16, 28, 32])
		for (const inset of [false, true]) {
			const value = { ...legacy, grouped: true, indent: px, insetFolders: inset };
			assert.equal(indentPixels(value), px);
			assert.deepEqual(read(value)?.organization, value);
		}
	for (const invalid of [-1, 0, 7, 9.5, 33, "16px", null, Number.NaN, Number.POSITIVE_INFINITY])
		assert.equal(read({ ...legacy, indent: invalid }), undefined);
	assert.equal(read({ ...legacy, insetFolders: 1 }), undefined);
});

test("Folder inset applies once; changing depth cannot resize the conversation icon column or the archive gap", () => {
	const sheet = (file: string) => readFileSync(new URL(`../src/${file}.module.css`, import.meta.url), "utf8");
	const columns = sheet("organization/columns");
	const rail = sheet("rail/layout");
	const tree = sheet("organization/tree");
	assert.match(columns, /\.columns\s*\{\s*--rail-step: var\(--tuning-indent\)/);
	assert.match(columns, /data-inset-folders[^{}]*projects[^{}]*spaces[^{}]*> \[data-coding-item-of="place"\]/);
	assert.match(rail, /--tuning-label-step: var\(--rail-step\)/);
	assert.match(rail, /padding-inline-start: var\(--tuning-label-step\)/);
	assert.match(
		tree,
		/pi\.coding\.archive-section[^{}]+\{\s*margin-block-start: calc\(var\(--tuning-section-gap\) - var\(--semantic-dimension-space-gap-small\)\)/,
	);
});

test("Manual reminders are opt-in, local, bounded and idempotent", () => {
	assert.equal(manualUnread.initial, false);
	assert.ok(unreadIds.stored?.schema);
	const list = Array.from({ length: 500 }, (_, i) => ids.workspace(`visit${i}`));
	const next = changeUnread(list, session.workspace, true);
	assert.deepEqual(next, [...list.slice(1), session.workspace]);
	assert.equal(changeUnread(next, session.workspace, true), next);
	assert.equal(changeUnread(list, session.workspace, false), list);
	assert.deepEqual(changeUnread(next, session.workspace, false), list.slice(1));
	assert.equal(checkValue(unreadIds.stored.schema, next), undefined);
	assert.ok(checkValue(unreadIds.stored.schema, [...list, session.workspace]));
	assert.ok(checkValue(unreadIds.stored.schema, [null]));
});
test("Only a present conversation offers exactly one reminder action", () => {
	for (const marked of [false, true]) {
		const actions = unreadActions(marked ? [session.workspace] : [], () => assert.fail());
		assert.equal(actions[0]?.icon, InboxIcon);
		assert.equal(actions[1]?.icon, CheckIcon);
		assert.deepEqual(
			actions.map((action) => action.appliesTo?.(session)),
			[!marked, marked],
		);
		for (const other of [project, space, resource, { ...session, presence: { kind: "inert" } } as const])
			assert.ok(actions.every((action) => !action.appliesTo?.(other)));
	}
});
test("Unread styling follows the exact conversation and its shortcuts, not enclosing rows", () => {
	const ids = new Set(["a"]);
	assert.ok(markedRow({ codingRow: "a" }, ids));
	assert.ok(markedRow({ tuningBookmark: "a", tuningBookmarkSession: "true" }, ids));
	assert.ok(!markedRow({ tuningBookmark: "a" }, ids));
	assert.ok(!markedRow({ codingRow: "b" }, ids));
	assert.ok(!markedRow({ codingThing: "a" }, ids));
});
