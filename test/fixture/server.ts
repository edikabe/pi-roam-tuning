import { defineFacet } from "@earendil-works/pi-roam/v1";
import { thingServer } from "@earendil-works/pi-roam/v1/server";
import { Sample } from "./contract.ts";
export default defineFacet((host) => {
	thingServer(host, Sample, { implement: () => ({ read: async () => null }) });
});
