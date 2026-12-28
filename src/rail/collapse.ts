import { type Command, CompressIcon } from "@earendil-works/pi-roam/v1/web";
import { groupMessages } from "../organization/messages.ts";
import { tuning } from "../plugin.ts";
import { browseOf, type CloseGroups, collapseTree, type TreeModel } from "./disclosures.ts";

// Pi owns key assignment. A stable declaration also works when the optional
// menu of personal plugins is turned off. No global key listener or default.
export const collapseAll: Command = {
	id: tuning.id("collapse-all"),
	title: groupMessages.message("collapseAll"),
	searchTerms: [groupMessages.message("collapseSearch"), groupMessages.message("collapseFolders")],
	icon: CompressIcon,
};

export function collapseSidebar(marker: HTMLElement | null, model: TreeModel, closeGroups?: CloseGroups) {
	const tree = browseOf(marker, model.root);
	if (tree) collapseTree(tree, model, closeGroups);
}
