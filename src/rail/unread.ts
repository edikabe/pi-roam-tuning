import { arr, bool, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { CheckIcon, InboxIcon } from "@earendil-works/pi-roam/v1/web";
import type { RailAction, RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { messages } from "../messages.ts";
import { tuning } from "../plugin.ts";

export const treeActivity = tuning.pageSlot<boolean>("tree-activity", {
	initial: false,
	stored: { version: 1, schema: bool() },
});
export const manualUnread = tuning.pageSlot<boolean>("manual-unread", {
	initial: false,
	stored: { version: 1, schema: bool() },
});
const limit = 500;
export const unreadIds = tuning.pageSlot<WorkspaceId[]>("unread-ids", {
	initial: [],
	stored: { version: 1, schema: arr(WorkspaceId, { max: limit }) },
});

export function changeUnread(list: WorkspaceId[], id: WorkspaceId, mark: boolean) {
	if (list.includes(id) === mark) return list;
	return mark ? [...list, id].slice(-limit) : list.filter((item) => item !== id);
}
function session(row: RailRow) {
	return row.kind === "workspace" && row.workspaceKind === SessionWorkspace.name && row.presence.kind === "present"
		? row.workspace
		: undefined;
}
export function unreadActions(
	list: WorkspaceId[],
	save: (update: (old: WorkspaceId[]) => WorkspaceId[]) => void,
): RailAction[] {
	const marked = new Set(list);
	return [true, false].map((mark) => ({
		id: tuning.id(mark ? "mark-unread" : "clear-unread"),
		title: messages.message(mark ? "markUnread" : "clearUnread"),
		icon: mark ? InboxIcon : CheckIcon,
		order: 72,
		appliesTo(row) {
			const id = session(row);
			return !!id && marked.has(id) !== mark;
		},
		async run(row) {
			const id = session(row);
			if (id) save((old) => changeUnread(old, id, mark));
		},
	}));
}
