import { Pi, type SessionId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import type { Links, Names, useLocate } from "@earendil-works/pi-roam/v1/web";

// Locate supplies the reader’s own path, including named but inert ancestors.
// As in Coding’s rail, let each workspace choose its own app when opened.
export function conversationPath(
	session: SessionId,
	located: ReturnType<typeof useLocate>,
	names: Pick<Names, "place">,
	links: Pick<Links, "href">,
) {
	if (located.kind !== "ready" || located.placement !== "workspace") return null;
	const { path } = located;
	const end = path.at(-1);
	if (path[0]?.kind !== Pi.name || !end?.present || end.workspace !== session || end.kind !== SessionWorkspace.name)
		return null;
	return {
		parents: path.slice(0, -1).map(({ workspace, kind, name, present }) => ({
			workspace,
			label: names.place(kind, name),
			href: present ? links.href({ kind: "workspace", workspace }) : undefined,
		})),
		current: {
			label: names.place(end.kind, end.name),
			href: links.href({ kind: "workspace", workspace: session }),
		},
	};
}
