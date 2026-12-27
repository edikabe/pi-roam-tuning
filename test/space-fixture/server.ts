import { defineFacet } from "@earendil-works/pi-roam/v1";
import { workspaceServer } from "@earendil-works/pi-roam/v1/server";
import { Space } from "./contract.ts";
export default defineFacet((host) => workspaceServer(host, Space, {}));
