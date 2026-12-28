import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inspect, type Phase, terminalLayout } from "../src/terminal.ts";

test("Empty opening waits for machine access and tries only once even on failure", () => {
	let phase: Phase = "hidden";
	for (const [i, ready] of [false, false, true, true].entries()) {
		const next = inspect(phase, true, true, ready);
		assert.equal(next.create, i === 2);
		phase = next.phase;
	}
	assert.equal(phase, "handled");
});
test("An occupied pane stays empty after last close until shown again", () => {
	for (const start of ["hidden", "waiting"] as const) {
		const occupied = inspect(start, true, false, true);
		assert.equal(occupied.create, false);
		const closed = inspect(occupied.phase, true, true, true);
		assert.equal(closed.create, false);
		const hidden = inspect(closed.phase, false, true, true);
		assert.equal(hidden.create, false);
		assert.equal(inspect(hidden.phase, true, true, true).create, true);
	}
});
test("Hiding while loading cancels the pending attempt", () => {
	assert.deepEqual(inspect("waiting", false, true, true), { phase: "hidden", create: false });
	assert.deepEqual(inspect("hidden", true, true, true), { phase: "handled", create: true });
});

test("Native layout takes precedence over the remembered single-tab preference", () => {
	assert.equal(terminalLayout(false, true), "native");
	assert.equal(terminalLayout(false, false), "native");
	assert.equal(terminalLayout(true, true), "compact");
	assert.equal(terminalLayout(true, false), "tabs");
});

test("The compact action labels match the French and English instructions and never label the kill button", () => {
	const css = readFileSync(new URL("../src/terminal.module.css", import.meta.url), "utf8");
	const action = css.split("button[data-terminals-new]")[1]?.split("& [data-terminals-item]")[0];
	assert.ok(action);
	assert.doesNotMatch(action, /data-terminals-kill/);
	for (const [file, rule] of [
		["README.fr.md", /&:lang\(fr\)::after\s*\{\s*content:\s*"([^"]+)"/],
		["README.md", /&::after\s*\{\s*content:\s*"([^"]+)"/],
	] as const) {
		const text = action.match(rule)?.[1];
		assert.ok(text);
		assert.ok(readFileSync(new URL(`../${file}`, import.meta.url), "utf8").includes(`**+ ${text}**`));
	}
});

test("The desktop list precedes the shell without reordering New after the tabs or using the footer", () => {
	const css = readFileSync(new URL("../src/terminal.module.css", import.meta.url), "utf8");
	assert.match(css, /& > \[data-terminals-list\]\s*\{\s*order: -1;/);
	assert.doesNotMatch(css, /data-terminals-footer|\border:\s*1;/);
});
