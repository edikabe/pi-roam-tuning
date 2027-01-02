import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { themes } from "../src/appearance/themes.ts";
import { defaults } from "../src/appearance/values.ts";
import { colorResults, iconResults, themeResults } from "../src/assistant/catalog.ts";
import { preview } from "../src/assistant/overlay.ts";
import { type Access, pinKey, plan, type Settings, selectChanges } from "../src/assistant/plan.ts";
import { controlName, initialPolicy, policy } from "../src/assistant/policy.ts";
import { type Proposal, problem, validProposal } from "../src/assistant/proposal.ts";
import { replay } from "../src/assistant/replay.ts";
import { guidance, tool, verbs } from "../src/assistant/tools.ts";
import { type Handles, write } from "../src/assistant/transaction.ts";
import { colors, lineIcons, symbols } from "../src/palette.ts";
import type { FolderStyle } from "../src/preferences.ts";
import { initial } from "../src/sync/profile.ts";

const home = ids.workspace("home");
const work = ids.workspace("work");
const first: FolderStyle = { workspace: home, symbol: "🖨️", color: "mint" };
const second: FolderStyle = { workspace: work, symbol: "💻", color: "iris" };
const pin = { type: "thing", id: ids.thing("visible") } as const;
const base: Settings = {
	reading: initial.reading,
	positions: [{ session: ids.session("chat"), conversation: ids.conversation("1"), id: ids.entry(4), progress: 3200 }],
	bookmarks: [{ session: ids.session("chat"), conversation: ids.conversation("1"), id: ids.entry(4), kind: "answer" }],
	organization: initial.organization,
	favorites: [],
	appearance: defaults,
	folders: [first, second],
	width: "normal",
	sidebar: true,
	showCommands: true,
	showColors: true,
	showDock: null,
	alignSessions: null,
	showChevrons: null,
	shortcuts: null,
};
const allowed: Access = {
	owner: true,
	rootVisible: true,
	coding: true,
	policy: { ...initialPolicy, links: true, restore: true },
	targets: new Map([
		[home, { title: "Homelab", type: "project" }],
		[work, { title: "Studio", type: "project" }],
	]),
	pins: new Map([[pinKey(pin), "Preview"]]),
};
function diff(p: Proposal, access: Partial<Access> = {}, current = base) {
	assert.ok(validProposal(p));
	return plan(p, current, { ...allowed, ...access });
}
function accept(p: Proposal, access: Partial<Access> = {}, current = base) {
	return selectChanges(current, diff(p, access, current).rows, new Set()).next;
}

test("The tool namespace only offers catalogs and proposals, not direct reads or writes", () => {
	assert.deepEqual(verbs, ["list_themes", "list_colors", "list_icons", "propose"]);
	assert.equal(tool("propose"), "edikabe__tuning__tools__propose");
	assert.equal(preview.stored, undefined);
	assert.equal(policy.stored?.version, 1);
	assert.ok(policy.stored?.schema);
	assert.equal(checkValue(policy.stored.schema, initialPolicy), undefined);
	assert.ok(checkValue(policy.stored.schema, { ...initialPolicy, links: 1 }));
	assert.deepEqual(initialPolicy, { style: true, layout: true, projects: true, links: false, restore: false });
});
test("Agent catalog IDs match the web palette, with accent insensitive search, emoji and groups", () => {
	assert.deepEqual(
		themeResults().map((theme) => theme.id),
		themes,
	);
	assert.deepEqual(
		themeResults().find((theme) => theme.fr === "Lagon"),
		{ id: "lagoon", en: "Lagoon", fr: "Lagon" },
	);
	assert.deepEqual(
		colorResults().map((c) => c.id),
		colors.slice(1),
	);
	assert.deepEqual(
		iconResults().map((i) => i.id),
		symbols.slice(1),
	);
	assert.deepEqual(
		iconResults("tinted").map((i) => i.id),
		[...lineIcons.keys()],
	);
	for (const query of ["💓", "Cœur qui bat", "beating heart"]) {
		assert.deepEqual(iconResults("all", query), [{ id: "💓", en: "Beating heart", fr: "Cœur qui bat" }]);
	}
	assert.deepEqual(colorResults("  EMERAUDE "), [{ id: "emerald", en: "Emerald", fr: "Émeraude" }]);
	assert.deepEqual(iconResults("tinted", "RESEAU"), [
		{ id: "line-neurology", en: "Neural network", fr: "Réseau neuronal" },
		{ id: "line-lan", en: "Network", fr: "Réseau" },
	]);
	assert.deepEqual(
		iconResults("all", "🖨️").map((i) => i.id),
		["🖨️"],
	);
	assert.deepEqual(iconResults("nope"), []);
	assert.deepEqual(colorResults("missing"), []);
});
test("Replayed calls reject malformed or extra fields, CSS, arbitrary URLs and invalid identifiers", () => {
	for (const body of [
		null,
		undefined,
		[],
		{},
		{ theme: "bad" },
		{ theme: "native", policy: { restore: true } },
		{ theme: "native", bookmarks: base.bookmarks },
		{ bookmarks: [] },
		{ positions: [] },
		{ html: "x" },
		{ width: "100vw" },
		{ folders: [] },
		{ folders: [{ workspace: "", color: "mint" }] },
		{ folders: [{ workspace: home, color: "url(x)" }] },
		{ folders: [{ workspace: home, symbol: "not-an-icon" }] },
		{ showDock: "yes" },
		{ shortcuts: [{ type: "app", id: "https://example.org" }] },
		{ shortcuts: [{ type: "thing", id: "https://example.org" }] },
		{ shortcuts: Array(9).fill(pin) },
		{ folders: Array(11).fill(first) },
		{ theme: "nord", reset: "appearance" },
	])
		assert.equal(validProposal(body), false, JSON.stringify(body));
	assert.equal(problem({}), "empty");
	assert.equal(problem({ reset: "all", width: "wide" }), "exclusive");
	assert.equal(problem({ folders: [{ workspace: home }] }), "symbol");
	assert.equal(problem({ folders: [first, first] }), "duplicate");
	assert.equal(problem({ shortcuts: [pin, pin] }), "duplicate");
	const folders = Array.from({ length: 10 }, (_, i) => ({
		...first,
		workspace: ids.workspace(`place-with-a-long-enough-identifier-${i}`),
		symbol: "line-auto-awesome",
	}));
	assert.equal(
		problem({
			folders,
			theme: "nord",
			corners: "soft",
			shortcuts: Array.from({ length: 8 }, (_, i) => ({
				type: "thing",
				id: ids.thing(`another-long-identifier-${i}`),
			})),
		}),
		"large",
	);
	assert.ok(validProposal({ folders: [{ workspace: home, symbol: "" }], shortcuts: [] }));
});
test("A partial folder suggestion preserves unmentioned attributes, hides inaccessible targets and removes only an explicit reset", () => {
	const p: Proposal = {
		folders: [
			{ workspace: home, symbol: "line-lan" },
			{ workspace: work, color: "teal" },
		],
	};
	const { rows, blocked } = diff(p, { targets: new Map([[home, { title: "Homelab", type: "project" }]]) });
	assert.ok(blocked);
	assert.equal(rows.length, 1);
	assert.equal(rows[0].key, "folder");
	assert.deepEqual(rows[0].after, { ...first, symbol: "line-lan" });
	assert.deepEqual(accept(p).folders, [
		{ ...first, symbol: "line-lan" },
		{ ...second, color: "teal" },
	]);
	assert.deepEqual(accept({ folders: [{ workspace: home, color: "plain", symbol: "" }] }).folders, [second]);
	assert.deepEqual(accept({ folders: [{ workspace: work, symbol: "⭐" }] }, {}, { ...base, folders: [] }).folders, [
		{ workspace: work, symbol: "⭐", color: "plain" },
	]);
	assert.deepEqual(diff({ folders: [first], theme: "native" }), { rows: [], blocked: false });
	assert.deepEqual(base.folders, [first, second]);
});
test("Personal permissions never grant owner-only switches or turn an unavailable link into a shortcut", () => {
	const p = { sidebar: false, showCommands: false, showDock: true, shortcuts: [pin], width: "wide" } as const;
	const { rows, blocked } = diff({ ...p, shortcuts: [pin] }, { owner: false, pins: new Map() });
	assert.ok(blocked);
	assert.deepEqual(
		rows.map((r) => r.key),
		["width", "showDock"],
	);
	assert.deepEqual(accept({ shortcuts: [pin] }).shortcuts, [pin]);
	assert.deepEqual(accept({ shortcuts: [] }).shortcuts, []);
	assert.equal(accept({ shortcuts: null }, {}, { ...base, shortcuts: [pin] }).shortcuts, null);
	assert.equal(diff({ showDock: true, shortcuts: [], showCommands: false }, { policy: initialPolicy }).rows.length, 0);
	const locked = { style: false, projects: false, layout: false, links: false, restore: true };
	assert.equal(
		diff(
			{
				folders: [{ workspace: home, color: "iris" }],
				showColors: false,
				theme: "terminal",
				width: "wide",
				highlight: true,
				chatSize: "large",
				showDock: true,
			},
			{ policy: locked },
		).rows.length,
		0,
	);
	assert.deepEqual(
		diff(
			{
				theme: "coffee",
				docsFont: "mono",
				chatFont: "ui",
				highlight: true,
				sidebar: false,
				width: "wide",
				folders: [{ workspace: work, symbol: "⭐" }],
			},
			{ coding: false },
		).rows.map((row) => row.key),
		["theme", "docsFont"],
	);
});
test("Reset requires opt-in and never affects bookmarks, reading positions or the Assistant policy", () => {
	const modified: Settings = {
		...base,
		showColors: false,
		shortcuts: [pin],
		sidebar: false,
		width: "wide",
		appearance: { ...defaults, theme: "cherry", highlight: true },
	};
	assert.deepEqual(diff({ reset: "all" }, { policy: initialPolicy }, modified), { rows: [], blocked: true });
	assert.deepEqual(accept({ reset: "appearance" }, {}, modified), { ...modified, appearance: defaults });
	assert.deepEqual(
		accept({ reset: "all" }, { targets: new Map([[home, { title: "Home", type: "project" }]]) }, modified),
		{
			...base,
			folders: [second],
		},
	);
	assert.deepEqual(
		accept({ reset: "all" }, { policy: { ...allowed.policy, layout: false, links: false } }, modified),
		{ ...modified, folders: [], showColors: true, appearance: { ...defaults, highlight: true } },
	);
});
test("One checkbox per change; the source and unchecked rows survive recalculating a preview", () => {
	const { rows } = diff({
		theme: "terminal",
		accent: "rose",
		corners: "soft",
		docsFont: "serif",
		chatFont: "mono",
		railFont: "ui",
		chatSize: "larger",
		railSize: "small",
		distinguish: true,
		highlight: true,
		reduceMotion: true,
		width: "wide",
		showDock: true,
	});
	assert.equal(rows.length, 13);
	const { next, count } = selectChanges(base, rows, new Set(["theme", "chatSize", "showDock"]));
	assert.equal(count, 10);
	assert.equal(next.appearance.theme, "native");
	assert.equal(next.appearance.chatSize, "native");
	assert.equal(next.appearance.railSize, "small");
	assert.equal(next.appearance.highlight, true);
	assert.equal(next.appearance.distinguish, true);
	assert.equal(next.appearance.accent, "rose");
	assert.equal(next.width, "wide");
	assert.equal(next.showDock, null);
	assert.equal(base.appearance.theme, "native");
	assert.deepEqual(selectChanges(base, rows, new Set(rows.map((r) => r.id))), { next: base, count: 0 });
});
function store(current: Settings, notReady?: keyof Settings, full?: keyof Settings) {
	const writes: string[] = [];
	function handle<K extends keyof Settings>(key: K) {
		return {
			ready: () => key !== notReady,
			read: () => current[key],
			set: (value: Settings[K]) => {
				writes.push(key);
				current[key] = value;
				return key !== full;
			},
		};
	}
	const handles: Handles = {
		reading: handle("reading"),
		positions: handle("positions"),
		bookmarks: handle("bookmarks"),
		organization: handle("organization"),
		favorites: handle("favorites"),
		appearance: handle("appearance"),
		width: handle("width"),
		sidebar: handle("sidebar"),
		showCommands: handle("showCommands"),
		showColors: handle("showColors"),
		showDock: handle("showDock"),
		alignSessions: handle("alignSessions"),
		showChevrons: handle("showChevrons"),
		shortcuts: handle("shortcuts"),
		folders: handle("folders"),
	};
	return { writes, handles, current };
}
test("Commit touches only selected slots; undo refuses a stale change before the first write", () => {
	const { handles, current, writes } = store({ ...base });
	const after = accept({ width: "wide", theme: "sakura" });
	assert.equal(write(handles, base, after), "saved");
	assert.deepEqual(writes, ["appearance", "width"]);
	current.sidebar = false;
	assert.equal(write(handles, after, base), "saved");
	assert.deepEqual(current, { ...base, sidebar: false });
	assert.equal(write(handles, base, after), "saved");
	current.width = "full";
	assert.equal(write(handles, after, base), "conflict");
	assert.equal(current.appearance.theme, "sakura");
	assert.equal(current.width, "full");
	assert.equal(writes.length, 6);
});
test("No writes before records are ready; storage refusal is reported rather than claiming persistence", () => {
	const pending = store({ ...base }, "width");
	const after = accept({ width: "compact", theme: "midnight" });
	assert.equal(write(pending.handles, base, after), "conflict");
	assert.deepEqual(pending.writes, []);
	const full = store({ ...base }, undefined, "appearance");
	assert.equal(write(full.handles, base, after), "temporary");
	assert.deepEqual(full.current, after);
	assert.equal(write(full.handles, after, after), "conflict");
});

test("Only successful, complete suggestions can affect a page; settled scripts use the actual subject", () => {
	const args = { kind: "object", value: { theme: "midnight" } } as const;
	const call = { status: "done", args } as const;
	assert.deepEqual(replay(call), args.value);
	for (const status of ["pending", "running", "parked", "error", "interrupted", "cancelled"] as const)
		assert.equal(replay({ ...call, status }), undefined);
	assert.equal(replay({ ...call, error: "denied" }), undefined);
	const cut = { kind: "cut", text: JSON.stringify(args.value) } as const;
	assert.equal(replay({ ...call, args: cut }), undefined);
	assert.equal(replay({ ...call, subject: null }), undefined);
	assert.equal(replay({ ...call, subject: {} }), undefined);
	assert.equal(replay({ ...call, subject: { theme: "bad" } }), undefined);
	const subject = { accent: "rose" };
	assert.deepEqual(replay({ ...call, subject }), subject);
	assert.deepEqual(replay({ ...call, args: cut, subject }), subject);
});

test("An inaccessible root blocks the folder and dock editors without disabling personal appearance", () => {
	const { blocked, rows } = diff(
		{ theme: "neon", showDock: true, showColors: false, shortcuts: [], folders: [{ workspace: home, symbol: "⭐" }] },
		{ rootVisible: false },
	);
	assert.ok(blocked);
	assert.deepEqual(
		rows.map((row) => row.key),
		["theme"],
	);
	assert.equal(
		diff({ shortcuts: [{ id: pin.id, type: pin.type }] }, {}, { ...base, shortcuts: [pin] }).rows.length,
		0,
	);
});

test("The Assistant tab advertises only the editors the reader has", () => {
	const names = (owner: boolean, coding: boolean, rootVisible: boolean) =>
		(["style", "layout", "projects", "links", "restore"] as const)
			.map((key) => controlName(key, { owner, coding, rootVisible }))
			.filter(Boolean);
	assert.deepEqual(names(true, true, true), ["style", "layout", "projects", "links", "restore"]);
	assert.deepEqual(names(false, true, true), ["style", "layout", "projects", "dockOnly", "restore"]);
	assert.deepEqual(names(false, true, false), ["style", "layout", "restore"]);
	assert.deepEqual(names(true, false, false), ["style", "commandsOnly", "restore"]);
	assert.deepEqual(names(false, false, false), ["style", "restore"]);
});

test("Both guides document the same tool set, permissions, dependencies and localized card", () => {
	for (const locale of ["en", "fr"]) {
		const doc = readFileSync(new URL(locale === "en" ? "../README.md" : "../README.fr.md", import.meta.url), "utf8");
		const image = `docs/screenshots/assistant-${locale}.png`;
		assert.ok(doc.includes(`](${image})](https://github.com/edikabe/pi-roam-tuning/blob/main/${image})`));
		assert.equal(
			readFileSync(new URL(`../${image}`, import.meta.url))
				.subarray(0, 8)
				.toString("hex"),
			"89504e470d0a1a0a",
		);
		for (const token of [
			...verbs,
			"Tuning → Assistant",
			"pi.chrome",
			"pi.harness",
			"pi.transcript",
			locale === "en" ? "README.fr.md" : "README.md",
		])
			assert.ok(doc.includes(token), `${locale}: ${token}`);
	}
});

test("Space suggestions use the reader’s own title and folder permissions, without adding metadata to the v1 style", () => {
	const workspace = ids.workspace("space");
	const style = { workspace, color: "iris", symbol: "line-lan" } as const;
	const proposal = { folders: [style] };
	const target = { type: "space", title: "Studio › Photos" } as const;
	const targets = new Map([[workspace, target]]);
	const { rows, blocked } = diff(proposal, { targets });
	assert.equal(blocked, false);
	assert.equal(rows.length, 1);
	const [row] = rows;
	assert.ok(row.key === "folder");
	assert.deepEqual(row.target, target);
	assert.equal(row.before.symbol, "");
	const saved = accept(proposal, { targets });
	assert.deepEqual(saved.folders, [first, second, style]);
	for (const access of [
		{},
		{ targets, policy: { ...allowed.policy, projects: false } },
		{ targets, rootVisible: false },
		{ targets, coding: false },
	]) {
		assert.deepEqual(diff(proposal, access), { rows: [], blocked: true });
		assert.deepEqual(
			accept({ reset: "all" }, access, saved).folders.find((f) => f.workspace === workspace),
			style,
		);
	}
	assert.deepEqual(accept({ reset: "all" }, { targets }, saved).folders, [first, second]);
});

test("The two desktop layout options follow the layout permission, selection and reset boundaries", () => {
	const proposal = { alignSessions: true, showChevrons: false };
	for (const access of [{ coding: false }, { policy: { ...allowed.policy, layout: false } }]) {
		assert.deepEqual(diff(proposal, access), { rows: [], blocked: true });
	}
	const { rows } = diff(proposal);
	assert.deepEqual(
		rows.map((row) => row.key),
		["showChevrons", "alignSessions"],
	);
	const { next } = selectChanges(base, rows, new Set(["alignSessions"]));
	assert.deepEqual(next, { ...base, showChevrons: false });
	const state = accept(proposal);
	assert.deepEqual(state, { ...base, ...proposal });
	assert.deepEqual(accept({ reset: "appearance" }, {}, state), state);
	assert.deepEqual(accept({ reset: "all" }, {}, state), { ...base, folders: [] });
	assert.equal(validProposal({ showChevrons: 1 }), false);
	assert.equal(validProposal({ alignSessions: "yes" }), false);
});

test("icon discovery names the targets before truncation and routes through a review card", () => {
	assert.match(guidance.description.slice(0, 60), /project and space icons/);
	assert.match(guidance.instructions, /Never rename or recreate/);
	assert.match(guidance.instructions, /not the conversation/);
	assert.ok(guidance.instructions.includes(tool("list_icons")));
	assert.ok(guidance.instructions.includes(`${tool("propose")}({folders:[{workspace,symbol}]})`));
	assert.match(guidance.instructions, /review the card/);
	for (const query of ["éclair", "lightning", "⚡"]) {
		const symbol = iconResults(undefined, query).find((entry) => entry.id === "⚡")?.id;
		assert.equal(symbol, "⚡");
		assert.ok(validProposal({ folders: [{ workspace: home, symbol }] }));
	}
});
