import { defineFacet } from "@earendil-works/pi-roam/v1";
import { switchesValue } from "@earendil-works/pi-roam/v1/harness";
import { serveToolSwitches } from "@earendil-works/pi-roam/v1/server/harness";
import { assistant, kind, verbs } from "./assistant/tools.ts";

// Only the standard tool switches live on the server. No profile, saved draft or account selector.
const switches = assistant.thingValue(kind, "switches", switchesValue(verbs));
export default defineFacet((host) => serveToolSwitches(host, kind, verbs, switches));
