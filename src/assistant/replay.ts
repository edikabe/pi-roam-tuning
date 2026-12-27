import type { ItemCall } from "@earendil-works/pi-roam/v1/web/transcript";
import { validProposal } from "./proposal.ts";

// A settled nested call's subject describes the actual arguments; the script's request may differ.
// A missing subject on such a call is not a reason to trust the request instead.
export function replay(call: Pick<ItemCall, "status" | "args" | "subject" | "error">) {
	if (call.status !== "done" || call.error !== undefined) return undefined;
	const input = call.subject !== undefined ? call.subject : call.args.kind === "object" ? call.args.value : null;
	return validProposal(input) ? input : undefined;
}
