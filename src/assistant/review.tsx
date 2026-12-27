import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Apps,
	useMe,
	useNames,
	usePageSlot,
	useRegistry,
	useTargetNames,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { ThingPages } from "@earendil-works/pi-roam/v1/web/kit";
import { useAppShortcuts } from "../apps.ts";
import { usePlaces } from "../places.ts";
import type { Pin } from "../preferences.ts";
import { Card } from "./card.tsx";
import { type Access, pinKey } from "./plan.ts";
import { policy } from "./policy.ts";
import type { Proposal } from "./proposal.ts";
import { useSettings } from "./state.ts";

type Context = { proposal: Proposal; access: Access };
// Never trust names from a transcript. Resolve IDs in the viewing person's own Pi.
export function Review({ proposal }: { proposal: Proposal }) {
	const me = useMe();
	const apps = useRegistry(Apps);
	const [allow] = usePageSlot(policy);
	if (me?.kind !== "person" || !apps) return null;
	const access: Access = {
		owner: me.owner,
		coding: apps.byId.has(CodingApp),
		policy: allow,
		rootVisible: false,
		targets: new Map(),
		pins: new Map(),
	};
	// Read the root only for enabled suggestions that need the place list or a dock.
	const all = allow.restore && proposal.reset === "all";
	const folders = allow.projects && (!!proposal.folders || all);
	const dock = allow.links && (proposal.shortcuts !== undefined || proposal.showDock !== undefined || all);
	if (access.coding && (folders || dock || (allow.projects && proposal.showColors !== undefined)))
		return <Root proposal={proposal} access={access} folders={folders} />;
	return <Resolved proposal={proposal} access={access} />;
}
function Root({ folders, access, proposal }: Context & { folders: boolean }) {
	const pi = useWorkspace(PI_WORKSPACE, ["info"]);
	if (pi.kind === "loading") return null;
	if (pi.kind !== "ready" || !pi.held.data.info.present) return <Resolved proposal={proposal} access={access} />;
	const visible = { ...access, rootVisible: true };
	return folders ? (
		<Targets proposal={proposal} access={visible} root={pi.held.data.info.workspace} />
	) : (
		<Resolved proposal={proposal} access={visible} />
	);
}
function Targets({ root, ...props }: Context & { root: WorkspaceId }) {
	const { status, targets } = usePlaces(root);
	if (status === "loading") return null;
	return <Resolved {...props} access={{ ...props.access, targets: new Map(targets.map((p) => [p.id, p])) }} />;
}
function Resolved(props: Context) {
	const { access, proposal } = props;
	const settings = useSettings();
	if (
		access.rootVisible &&
		access.policy.links &&
		(proposal.shortcuts !== undefined || (access.policy.restore && proposal.reset === "all"))
	)
		return <Links {...props} settings={settings} />;
	return <Card key={String(settings.synced)} {...props} {...settings} />;
}
function Links({ access, proposal, settings }: Context & { settings: ReturnType<typeof useSettings> }) {
	const apps = useAppShortcuts();
	const pages = useRegistry(ThingPages);
	const names = useNames();
	const items: Pin[] = [...(proposal.shortcuts ?? []), ...(settings.saved.shortcuts ?? [])];
	const targets = useTargetNames({ things: items.flatMap((p) => (p.type === "thing" ? [p.id] : [])) });
	const pins = new Map(apps.map((app) => [pinKey(app.pin), app.title]));
	for (const pin of items)
		if (pin.type === "thing") {
			const thing = targets.things.get(pin.id);
			if (thing && pages?.get(thing.kind)?.value.views.length)
				pins.set(pinKey(pin), names.thing(thing.kind, thing.name));
		}
	if (targets.loading) return null;
	return <Card key={String(settings.synced)} {...settings} proposal={proposal} access={{ ...access, pins }} />;
}
