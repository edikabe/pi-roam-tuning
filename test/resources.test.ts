import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValue } from "@earendil-works/pi-roam/v1";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { collapsed, foldLimit, foldTogether, isFolded, setFolded } from "../src/organization/device.ts";
import { foldResourcesByDefault, native } from "../src/organization/options.ts";
import { decodeProfile, initial } from "../src/sync/profile.ts";

const root = ids.workspace("home");
const resources = "resources:studio";
const inherited = `${resources}:above`;
const closed = (choices: string[], id: string, defaultClosed = true) =>
	isFolded(new Set(choices), root, id, defaultClosed);

test("The folder resources default is opt-out in grouped v1 profiles without rewriting earlier data", () => {
	const { foldResources, ...old } = { ...native, grouped: true };
	const read = (organization: unknown) => decodeProfile({ version: 1, value: { ...initial, organization } });
	assert.equal(foldResources, true);
	assert.equal(foldResourcesByDefault(native), false);
	assert.equal(foldResourcesByDefault(old), true);
	assert.deepEqual(read(old)?.organization, old);
	for (const enabled of [false, true]) {
		const organization = { ...old, foldResources: enabled };
		assert.deepEqual(read(organization)?.organization, organization);
		assert.equal(foldResourcesByDefault(organization), enabled);
	}
	for (const invalid of [0, null, "false"]) assert.equal(read({ ...old, foldResources: invalid }), undefined);
});
test("Manual choices override the default independently for Resources, Inherited, each folder and each root", () => {
	assert.equal(closed([], resources), true);
	assert.equal(closed([], resources, false), false);
	const first = setFolded([], root, resources, false, true);
	assert.equal(closed(first, resources), false);
	assert.equal(closed(first, inherited), true);
	assert.equal(closed(first, "resources:another"), true);
	assert.equal(isFolded(new Set(first), ids.workspace("elsewhere"), resources, true), true);
	const both = setFolded(first, root, inherited, false, true);
	assert.deepEqual(setFolded(both, root, inherited, false, true), both);
	const hidden = setFolded(both, root, resources, true, true);
	assert.equal(closed(hidden, resources, false), true);
	assert.equal(closed(hidden, inherited), false);
	const reopened = setFolded(hidden, root, resources, false, true);
	assert.equal(closed(reopened, resources), false);
	assert.equal(closed(reopened, inherited), false);
	assert.equal(reopened.length, 2);
});
test("Old closed records still win, ordinary group opens need no record, and Collapse all replaces explicit openings", () => {
	const old = [`${root}:projects`, `${root}:${resources}`];
	assert.ok(closed(old, resources, false));
	const projects = setFolded(old, root, "projects", false, false);
	assert.deepEqual(projects, [`${root}:${resources}`]);
	const manual = setFolded(setFolded(projects, root, resources, false, true), root, inherited, false, true);
	const all = foldTogether(manual, root, [resources, inherited, "projects"]);
	assert.ok(closed(all, resources, false) && closed(all, inherited, false));
	assert.equal(all.length, 3);
	assert.deepEqual(old, [`${root}:projects`, `${root}:${resources}`]);
	assert.ok(collapsed.stored?.schema);
	const full = setFolded(
		Array.from({ length: foldLimit }, (_, i) => `key:${i}`),
		root,
		resources,
		false,
		true,
	);
	assert.equal(full.length, foldLimit);
	assert.equal(checkValue(collapsed.stored.schema, full), undefined);
	assert.equal(closed(full, resources), false);
});
