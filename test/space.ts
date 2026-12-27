import { join } from "node:path";
import { BACKGROUND_CONTEXT as ctx, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import type { OpenedPage } from "@earendil-works/pi-roam/v1/testing";
import { Space } from "./space-fixture/contract.ts";

export const companion = process.env.TUNING_SPACES ?? join(import.meta.dirname, "space-fixture");
export async function makeSpace(page: OpenedPage, name: string, parent?: WorkspaceId) {
	return page.server.host.root(async (root) => {
		const things = await root.get(Things, {});
		return (
			await makeWorkspace(
				things,
				Space,
				{
					workspace: parent ?? (await things.pi({}, root)),
					name,
					input: {},
					by: { kind: "person", person: page.as.person },
				},
				root,
			)
		).workspace;
	}, ctx);
}
