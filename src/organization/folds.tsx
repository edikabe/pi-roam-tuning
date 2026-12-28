import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { createContext, type ReactNode, useContext, useState } from "react";
import { useSetting } from "../sync/connection.ts";
import { collapsed, foldTogether, isFolded, setFolded } from "./device.ts";
import { foldResourcesByDefault } from "./options.ts";

type Folds = {
	isFolded: (id: string, folderResource: boolean) => boolean;
	change: (id: string, closed: boolean, folderResource: boolean) => void;
	collapse: (ids: readonly string[]) => void;
};
const GroupFolds = createContext<Folds | null>(null);
export const useGroupFolds = () => useContext(GroupFolds);

// The command in the rail header and the groups in Places share one update.
// A temporary choice lives only as long as this grouped rail does.
export function FoldProvider({ root, children }: { root: WorkspaceId; children: ReactNode }) {
	const [options] = useSetting("organization");
	const [saved, persist] = usePageSlot(collapsed);
	const [temporary, keep] = useState<string[]>([]);
	const write = options.remember ? persist : keep;
	const folded = new Set(options.remember ? saved : temporary);
	const value: Folds = {
		isFolded: (id, folderResource) => isFolded(folded, root, id, folderResource && foldResourcesByDefault(options)),
		change: (id, closed, folderResource) => write((list) => setFolded(list, root, id, closed, folderResource)),
		collapse: (ids) => write((list) => foldTogether(list, root, ids)),
	};
	return <GroupFolds.Provider value={value}>{children}</GroupFolds.Provider>;
}
