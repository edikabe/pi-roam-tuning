import { editor, method, nul, obj, plugin, viewer } from "@earendil-works/pi-roam/v1";

const sample = plugin("edikabe.sample");
export const title = sample.messages({ en: { title: "Sample" }, fr: { title: "Exemple" } });
export const view = sample.view("view");
export const Sample = sample.thing("panel", {
	version: 1,
	make: { atLeast: editor },
	state: {},
	methods: { read: method(obj({}), nul()) },
	ticks: { inspect: { label: title.message("title"), gives: ["read"], atLeast: viewer } },
});
