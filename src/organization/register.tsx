import { isChordError, type Writable } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	Apps,
	Components,
	componentOf,
	slotOf,
	useComponent,
	useHost,
	usePageSlot,
	usePageView,
	useRegistry,
} from "@earendil-works/pi-roam/v1/web";
import { type RailAction, type RailModel, RailView } from "@earendil-works/pi-roam/v1/web/coding";
import { type ComponentType, useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { tuning } from "../plugin.ts";
import { changeUnread, manualUnread, unreadActions, unreadIds } from "../rail/unread.ts";
import { useAccount, useSetting } from "../sync/connection.ts";
import { slots } from "../sync/local.ts";
import type { ViewSlot } from "../views.ts";
import { collapsed, recent } from "./device.ts";
import { FoldProvider } from "./folds.tsx";
import { groupMessages } from "./messages.ts";
import { asFavorite } from "./model.ts";
import { changeFavorite, matches, visit } from "./options.ts";
import { GroupedPlaces } from "./tree.tsx";

type View = ComponentType<{ readonly model: RailModel }>;

type Contributions = { views: ViewSlot; actions: Writable<readonly RailAction[]> };
// Keep Coding's own header, search, pins, third-party sections and archive. Only
// substitute the body of Places; never mount a second (hidden) tree.
function withGroups(Native: View): View {
	return function Organized({ model }) {
		const wrapped = useMemo(
			() => ({
				...model,
				sections: model.sections.map((section) =>
					section.slot === "body" && section.part === "pi.coding.places"
						? { ...section, component: GroupedPlaces }
						: section,
				),
			}),
			[model],
		);
		return (
			<FoldProvider root={model.root}>
				<Native model={wrapped} />
			</FoldProvider>
		);
	};
}
function publish<T>(out: Pick<Writable<readonly T[]>, "set">, entries: readonly T[]) {
	try {
		out.set(entries);
	} catch (error) {
		if (!isChordError(error, "released") || error.reason !== "ended") throw error;
	}
}
export function Organization({ views, actions }: Contributions) {
	const [options] = useSetting("organization");
	const { status, saving, profile } = useAccount();
	const local = slotOf(useHost(), slots.organization);
	const ready = useSyncExternalStore(local.subscribe, local.ready);
	const settled = status === "ready" && !saving && (!!profile || ready);
	const coding = useRegistry(Apps)?.byId.has(CodingApp);
	const view = useComponent(RailView);
	const active = useRegistry(Components)?.get(RailView.name)?.value;
	const own = useRef<View | null>(null);
	const enabled = options.grouped && !!coding;
	useLayoutEffect(() => {
		// Respect an existing replacement. When our contribution wins, never wrap it again.
		if (own.current && (!enabled || view !== own.current)) {
			own.current = null;
			publish(views, []);
			return;
		}
		if (!enabled || !view || active?.replaces || own.current) return;
		own.current = withGroups(view);
		publish(views, [componentOf(RailView, own.current, { replaces: true })]);
	}, [enabled, view, active, views]);
	const ours = !!active?.replaces && view === own.current;
	return (
		<>
			<RowActions
				actions={actions}
				on={enabled && ours && !options.hidden.includes("favorites") && status === "ready"}
			/>
			<History
				enabled={enabled && ours}
				settled={settled}
				track={options.grouped && !options.hidden.includes("recent")}
				remember={options.remember}
			/>
		</>
	);
}
function RowActions({ actions, on }: { actions: Contributions["actions"]; on: boolean }) {
	const [manual] = usePageSlot(manualUnread);
	const [ids] = usePageSlot(unreadIds);
	const marks = slotOf(useHost(), unreadIds);
	const ready = useSyncExternalStore(marks.subscribe, marks.ready);
	const [favorites, save] = useSetting("favorites");
	const update = useRef(save);
	useLayoutEffect(() => {
		update.current = save;
	});
	useLayoutEffect(() => {
		const entries: RailAction[] = [true, false].map((add) => ({
			id: tuning.id(add ? "add-favorite" : "remove-favorite"),
			title: groupMessages.message(add ? "add" : "remove"),
			order: 73,
			appliesTo(row) {
				const item = asFavorite(row);
				return !!item && favorites.some((f) => matches(item, f)) !== add;
			},
			async run(row) {
				const item = asFavorite(row);
				if (item) update.current((list) => changeFavorite(list, item, add));
			},
		}));
		publish(actions, [
			...(on ? entries : []),
			...(manual && ready ? unreadActions(ids, (update) => marks.set(update)) : []),
		]);
	}, [on, favorites, actions, manual, ready, ids, marks]);
	return null;
}
function History({
	enabled,
	settled,
	track,
	remember,
}: {
	enabled: boolean;
	settled: boolean;
	track: boolean;
	remember: boolean;
}) {
	const host = useHost();
	const page = usePageView();
	const marks = slotOf(host, unreadIds);
	const [manual] = usePageSlot(manualUnread);
	const marksReady = useSyncExternalStore(marks.subscribe, marks.ready);
	const history = slotOf(host, recent);
	const ready = useSyncExternalStore(history.subscribe, history.ready);
	const folds = slotOf(host, collapsed);
	const foldsReady = useSyncExternalStore(folds.subscribe, folds.ready);
	useEffect(() => {
		if (settled && foldsReady && !remember && folds.read().length) folds.remove();
	}, [settled, foldsReady, remember, folds]);
	const last =
		page.kind === "app" && page.app.id === CodingApp && page.target?.kind === "workspace"
			? page.path.at(-1)
			: undefined;
	const id = last?.present && last.kind === SessionWorkspace.name ? last.workspace : undefined;
	useEffect(() => {
		// Only clear on entry, never in response to marking the open conversation.
		if (manual && marksReady && id && marks.read().includes(id)) marks.set((list) => changeUnread(list, id, false));
	}, [manual, marksReady, marks, id]);
	useEffect(() => {
		if (!ready || !settled) return;
		if (!track) {
			if (history.read().length) history.remove();
			return;
		}
		if (enabled && id && history.read()[0] !== id) history.set((list) => visit(list, id));
	}, [ready, settled, track, enabled, id, history]);
	return null;
}
