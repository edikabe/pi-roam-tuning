import assert from "node:assert/strict";
import { test } from "node:test";
import { bannerSelection } from "../src/banner-apps.ts";

const pins = ["edikabe.tasks.app", "edikabe.agents-activity.app", "edikabe.routines.app", "pi.chrome.plugins"].map(
	(id) => ({ type: "app" as const, id }),
);
const apps = pins.map((pin) => ({ pin }));
test("title bar keeps dock order, skips unavailable apps and never substitutes a resource", () => {
	assert.deepEqual(bannerSelection([...pins].reverse(), apps, false, true), [...apps].reverse());
	assert.deepEqual(bannerSelection(pins, apps.slice(0, 3), true, true), [apps[0]]);
	assert.deepEqual(bannerSelection([], apps, false, true), []);
	assert.deepEqual(bannerSelection([{ type: "thing", id: "sample" }], apps, false, true), []);
});
test("session keeps native activity and owner routines buttons", () => {
	assert.deepEqual(bannerSelection(pins, apps, true, true), [apps[0], apps[3]]);
	assert.deepEqual(bannerSelection(pins, apps, true, false), [apps[0], apps[2], apps[3]]);
});
