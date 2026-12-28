import assert from "node:assert/strict";
import { test } from "node:test";
import { createLanguage, type PathRow, Pi } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import type { Links, Names } from "@earendil-works/pi-roam/v1/web";
import { conversationPath } from "../src/reading/path.ts";
import { pathLabels } from "../src/reading/path-labels.ts";
import { Space } from "./space-fixture/contract.ts";

const session = ids.session("chat");
const root: PathRow = { workspace: ids.workspace("pi"), kind: Pi.name, name: "Root", present: true, opensWith: null };
const project: PathRow = { ...root, workspace: ids.workspace("project"), kind: Project.name, name: "Studio" };
const space: PathRow = { ...project, workspace: ids.workspace("space"), kind: Space.name };
const chat: PathRow = { ...root, workspace: session, kind: SessionWorkspace.name, name: "📷 Travel" };
const names: Pick<Names, "place"> = { place: (kind, name) => (kind === Pi.name ? "Global" : name) };
const links: Pick<Links, "href"> = {
	href(target, destination) {
		assert.equal(target.kind, "workspace");
		assert.equal(destination, undefined);
		return `native:${target.workspace}`;
	},
};

function ready(...path: PathRow[]) {
	return { kind: "ready", placement: "workspace", path, row: path.at(-1) ?? chat } as const;
}

test("A root conversation uses Pi’s display name and native links, including the current page", () => {
	assert.deepEqual(conversationPath(session, ready(root, chat), names, links), {
		parents: [{ workspace: root.workspace, label: "Global", href: "native:pi" }],
		current: { label: chat.name, href: "native:chat" },
	});
});

test("Nested spaces, duplicate names, moves and renames follow the latest path, not cached titles", () => {
	const child = { ...space, workspace: ids.workspace("child"), name: "Lyon / 2026" };
	const nested = conversationPath(session, ready(root, space, child, project, chat), names, links);
	assert.deepEqual(
		nested?.parents.map(({ label, href }) => [label, href]),
		[
			["Global", "native:pi"],
			["Studio", "native:space"],
			["Lyon / 2026", "native:child"],
			["Studio", "native:project"],
		],
	);
	const moved = conversationPath(
		session,
		ready(root, { ...project, name: "Photos" }, { ...chat, name: "Print" }),
		names,
		links,
	);
	assert.deepEqual(
		moved?.parents.map(({ label }) => label),
		["Global", "Photos"],
	);
	assert.equal(moved?.current.label, "Print");
});

test("Inert ancestors are named but never passed to the link builder, even Global", () => {
	const located = ready({ ...root, present: false }, { ...space, present: false }, project, chat);
	const path = conversationPath(session, located, names, {
		href(target) {
			assert.ok(target.workspace === project.workspace || target.workspace === session);
			return links.href(target);
		},
	});
	assert.deepEqual(
		path?.parents.map(({ label, href }) => [label, href]),
		[
			["Global", undefined],
			["Studio", undefined],
			["Studio", "native:project"],
		],
	);
});

test("No path or links while loading, on denial or failure, or for a missing, inert or stale session", () => {
	const refuse = () => assert.fail("must not resolve names or links");
	for (const located of [
		{ kind: "loading" },
		{ kind: "unavailable", why: undefined },
		{ kind: "failed", error: "offline" },
		ready(),
		ready(project, chat),
		ready(root, { ...chat, present: false }),
		ready(root, { ...chat, workspace: ids.session("other") }),
		ready(root, { ...chat, kind: Project.name }),
	] as const) {
		assert.equal(conversationPath(session, located, { place: refuse }, { href: refuse }), null);
	}
});

test("The navigation landmark switches language live and falls back to English", () => {
	const language = (locale: string) =>
		createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
	let current = language("en");
	const t = pathLabels.reading(() => current);
	assert.equal(t("path"), "Conversation path");
	current = language("fr-CA");
	assert.equal(t("path"), "Fil d’Ariane de la discussion");
	current = language("es");
	assert.equal(t("path"), "Conversation path");
});
