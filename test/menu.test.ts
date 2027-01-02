import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("Center only the command popup, leaving drawer and native transforms alone", () => {
	const css = readFileSync(new URL("../src/sidebar.module.css", import.meta.url), "utf8");
	const rule = css.split("[data-command-menu]:not(:has(> [data-command-handle])) {")[1]?.split("}")[0];
	assert.ok(rule);
	assert.match(rule, /inset-block-start: 50%;/);
	assert.match(rule, /translate: 0 -50%;/);
	assert.doesNotMatch(rule, /transform:/);
});
