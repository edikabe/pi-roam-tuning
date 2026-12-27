import { bool, obj, type Static } from "@earendil-works/pi-roam/v1";
import { tuning } from "../plugin.ts";

const schema = obj({ style: bool(), layout: bool(), projects: bool(), links: bool(), restore: bool() });
export type Policy = Static<typeof schema>;
export const initialPolicy: Policy = { style: true, layout: true, projects: true, links: false, restore: false };
// Deliberately not a proposal field. Only a person using the preferences panel can change these limits.
export const policy = tuning.pageSlot<Policy>("suggestions", {
	initial: initialPolicy,
	stored: { version: 1, schema },
});

export type Capabilities = { coding: boolean; owner: boolean; rootVisible: boolean };
// Never advertise an owner-only option or a missing editor.
export function controlName(key: keyof Policy, { coding, owner, rootVisible }: Capabilities) {
	const dock = coding && rootVisible;
	switch (key) {
		case "layout":
			return coding ? key : undefined;
		case "projects":
			return dock ? key : undefined;
		case "links":
			return owner ? (dock ? key : "commandsOnly") : dock ? "dockOnly" : undefined;
		default:
			return key;
	}
}
