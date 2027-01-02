import { defineFacet } from "@earendil-works/pi-roam/v1";
import { switchesValue } from "@earendil-works/pi-roam/v1/harness";
import { serveSelections } from "@earendil-works/pi-roam/v1/server";
import { serveToolSwitches } from "@earendil-works/pi-roam/v1/server/harness";
import { Preferences } from "@earendil-works/pi-roam/v1/server/preferences";
import { assistant, kind, verbs } from "./assistant/tools.ts";
import { working } from "./rail/working.ts";
import { profile } from "./sync/profile.ts";

// Tool switches belong to a workspace; Pi resolves the profile separately from the signed-in person.
const switches = assistant.thingValue(kind, "switches", switchesValue(verbs));
export default defineFacet((host, self) => {
	self.contribute(Preferences, [profile]);
	serveSelections(host, [working]);
	serveToolSwitches(host, kind, verbs, switches);
});
