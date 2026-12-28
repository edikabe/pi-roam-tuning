import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { ChevronRightIcon, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import {
	type HeldLevel,
	type LevelAnswer,
	type LevelThings,
	type RailModel,
	type RailRow,
	RailRowView,
} from "@earendil-works/pi-roam/v1/web/coding";
import {
	type CSSProperties,
	createContext,
	memo,
	type ReactNode,
	useContext,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useRailToggle } from "../settings.ts";
import { useSetting } from "../sync/connection.ts";
import { targetsByKind } from "../targets.ts";
import { ArchiveBadge, useArchiveSlot } from "./archive.tsx";
import { watchClockColumn } from "./clock.ts";
import columns from "./columns.module.css";
import { recent } from "./device.ts";
import { useGroupFolds } from "./folds.tsx";
import { recentItems, useBookmarks } from "./links.tsx";
import { groupMessages } from "./messages.ts";
import { divide, size } from "./model.ts";
import { indentPixels, type Organization, ordered, showBubbles } from "./options.ts";
import styles from "./tree.module.css";

type Tree = {
	model: RailModel;
	options: Organization;
	pinned: ReadonlySet<string>;
};
const Rail = createContext<Tree | null>(null);
function useTree() {
	const tree = useContext(Rail);
	if (!tree) throw Error("Missing rail");
	return tree;
}

// Pin placement is private to Coding. Follow just its rendered pages, not an account's
// pin marks: a pin outside those pages must remain available at its original place.
function useShownPins() {
	const ref = useRef<HTMLElement>(null);
	const [ids, set] = useState<ReadonlySet<string>>(new Set());
	useLayoutEffect(() => {
		const section = ref.current
			?.closest("[data-coding-browse]")
			?.querySelector('[data-coding-section="pi.coding.pinned-section"]');
		if (!section) return;
		const read = () => {
			const next = new Set<string>();
			for (const node of section.querySelectorAll<HTMLElement>("[data-coding-pinned-item]")) {
				const id = node.dataset.codingPinnedItem;
				if (id) next.add(id);
			}
			set((before) => (before.size === next.size && [...next].every((id) => before.has(id)) ? before : next));
		};
		read();
		const watch = new MutationObserver(read);
		watch.observe(section, { childList: true, subtree: true });
		return () => watch.disconnect();
	}, []);
	return { ref, ids };
}
export function GroupedPlaces({ model }: { model: RailModel }) {
	const { ref, ids } = useShownPins();
	const [options] = useSetting("organization");
	const [aligned] = useRailToggle("alignSessions", true);
	useLayoutEffect(() => {
		const browse = ref.current?.closest<HTMLElement>("[data-coding-browse]");
		if (browse && typeof ResizeObserver !== "undefined") return watchClockColumn(browse);
	}, [ref]);
	const archive = useArchiveSlot(
		ref,
		options.counts && model.sections.some((section) => section.part === "pi.coding.archive-section"),
	);
	const tree = {
		model,
		options,
		pinned: ids,
	};
	return (
		<nav
			ref={ref}
			data-coding-places={model.root}
			className={`${styles.tree} ${columns.columns}`}
			data-bubbles={showBubbles(options, aligned) || undefined}
			data-inset-folders={options.insetFolders !== false || undefined}
			style={{ "--tuning-indent": `${indentPixels(options)}px` } as CSSProperties}
			data-tuning-grouped=""
			data-compact={options.compact || undefined}
		>
			{archive ? <ArchiveBadge target={archive} root={model.root} /> : null}
			<Rail.Provider value={tree}>
				<Level answer={model.source.useLevel(model.root, model.rootPath)} depth={0} />
			</Rail.Provider>
		</nav>
	);
}
function Fold({
	id,
	title,
	count,
	children,
	sub = false,
	folderResource = false,
}: {
	id: string;
	title: string;
	count: number;
	children: ReactNode;
	sub?: boolean;
	folderResource?: boolean;
}) {
	const { options } = useTree();
	const folds = useGroupFolds();
	const { locale, t } = useMessages(groupMessages);
	const open = !folds?.isFolded(id, folderResource);
	return (
		<section aria-label={title} data-tuning-group={id} className={sub ? undefined : styles.group}>
			<button
				className={styles.fold}
				type="button"
				aria-expanded={open}
				onClick={() => folds?.change(id, open, folderResource)}
			>
				<ChevronRightIcon />
				<span data-coding-group-name="">{title}</span>
				{options.counts ? <small>{count.toLocaleString(locale)}</small> : null}
			</button>
			{open ? count ? children : <div className={styles.note}>{t("empty")}</div> : null}
		</section>
	);
}
function Level({ answer, depth, folder = false }: { answer: LevelAnswer<HeldLevel>; depth: number; folder?: boolean }) {
	const { t } = useMessages(groupMessages);
	if (answer.kind === "loading") return null;
	if (answer.kind !== "ready")
		return (
			<div className={styles.note}>{answer.kind === "failed" ? answer.error : (answer.why ?? t("unavailable"))}</div>
		);
	return <Rows held={answer.value} depth={depth} folder={folder} />;
}
function Rows({ held, depth, folder }: { held: HeldLevel; depth: number; folder: boolean }) {
	const { model, pinned, options } = useTree();
	const { t } = useMessages(groupMessages);
	const level = useMemo(() => model.level(held), [held, model]);
	const groups = useMemo(() => divide(level, pinned), [level, pinned]);
	const resources =
		held.present && model.thingsShown !== "none" ? (
			<Resources id={level.workspace} path={held.path} depth={depth} folder={folder} />
		) : null;
	const items = (rows: readonly RailRow[]) =>
		rows.map((row) => (
			<Item key={row.kind === "workspace" ? row.workspace : row.thing} model={model} row={row} depth={depth} />
		));
	const empty = held.children !== undefined && !groups.sessions.length && !level.places.length;
	const body =
		depth > 0 ? (
			<>
				{items(groups.sessions)}
				{items(level.places)}
				{resources}
				{empty && held.present ? <div className={styles.empty}>{t("empty")}</div> : null}
			</>
		) : (
			<>
				{ordered(options.order).map((key) => {
					if (options.hidden.includes(key)) return null;
					if (key === "resources")
						return (
							<div key={key} className={styles.slot}>
								{resources}
							</div>
						);
					if (key === "recent" || key === "favorites") return <Bookmarks key={key} kind={key} />;
					const rows = groups[key];
					return !rows.length && options.hideEmpty ? null : (
						<Fold id={key} key={key} title={t(key)} count={rows.length}>
							{items(rows)}
						</Fold>
					);
				})}
				{groups.other.length ? (
					<Fold id="other" count={groups.other.length} title={t("other")}>
						{items(groups.other)}
					</Fold>
				) : null}
			</>
		);
	return (
		<div data-coding-level={level.workspace} style={indent(depth)}>
			{body}
		</div>
	);
}
function Bookmarks({ kind }: { kind: "favorites" | "recent" }) {
	const { t } = useMessages(groupMessages);
	const { model, options } = useTree();
	const [favorites] = useSetting("favorites");
	const [history] = usePageSlot(recent);
	const rows = useBookmarks(
		kind === "favorites" ? favorites : recentItems(history),
		model.thingsShown,
		kind === "favorites",
	);
	return !rows.length && options.hideEmpty ? null : (
		<Fold id={kind} title={t(kind)} count={rows.length}>
			{rows}
		</Fold>
	);
}
const indent = (depth: number): CSSProperties => ({ "--rail-depth": depth }) as CSSProperties;
const Item = memo(function Item({ model, row, depth }: { model: RailModel; row: RailRow; depth: number }) {
	const session = row.kind === "workspace" && row.workspaceKind === SessionWorkspace.name;
	return (
		<div
			data-coding-item={row.kind === "workspace" ? row.workspace : row.thing}
			data-coding-item-of={row.kind === "workspace" ? (session ? "session" : "place") : undefined}
		>
			<RailRowView row={row} model={model} />
			{row.kind === "workspace" ? <Below row={row} model={model} depth={depth + 1} session={session} /> : null}
		</div>
	);
});
type PlaceRow = Extract<RailRow, { kind: "workspace" }>;
function Below({ row, model, depth, session }: { row: PlaceRow; model: RailModel; depth: number; session: boolean }) {
	const open = model.state.useOpening(row.workspace);
	if (row.presence.kind !== "inert" && (open === "folded" || !model.folds(row))) return null;
	if (session && row.presence.kind !== "inert")
		return (
			<div style={indent(depth)} data-coding-level={row.workspace}>
				<Resources id={row.workspace} path={row.path} depth={depth} session />
			</div>
		);
	return <Branch model={model} row={row} depth={depth} />;
}
function Branch({ model, row, depth }: { model: RailModel; row: PlaceRow; depth: number }) {
	return (
		<Level
			answer={model.source.useLevel(row.workspace, row.path)}
			depth={depth}
			folder={targetsByKind.has(row.workspaceKind)}
		/>
	);
}
type Ready = Extract<LevelThings, { kind: "ready" }>;
function Resources({
	id,
	path,
	depth,
	session = false,
	folder = false,
}: {
	id: WorkspaceId;
	path: readonly WorkspaceId[];
	depth: number;
	session?: boolean;
	folder?: boolean;
}) {
	const { t } = useMessages(groupMessages);
	const { model, options } = useTree();
	const listed = model.source.useThings(id);
	const grouping = model.source.useGrouping();
	const things = session ? model.sessionThings(id, path, listed, grouping) : model.things(id, path, listed, grouping);
	if (things.kind === "loading") return null;
	if (things.kind === "failed") return <div className={styles.note}>{things.error}</div>;
	const all = model.thingsShown === "all";
	const count = size(things, all);
	if (!count && options.hideEmpty && !session) return null;
	const nested = depth > 0;
	const key = nested ? `resources:${id}` : "resources";
	const base = depth + (nested && !session ? 1 : 0);
	const rows = (list: readonly RailRow[], extra = 0) =>
		list.map((row) =>
			row.kind === "thing" ? (
				<div key={row.thing} data-coding-item={row.thing} style={indent(base + extra)}>
					<RailRowView model={model} row={row} />
				</div>
			) : null,
		);
	const groups = (list: Ready["here"], prefix: string, extra = 0) =>
		list.map(({ group, rows: content }) =>
			content.length === 1 ? (
				rows(content, extra)
			) : (
				<Fold sub key={group.key} id={`${key}:${prefix}:${group.key}`} title={group.title} count={content.length}>
					{rows(content, extra + 1)}
				</Fold>
			),
		);
	const content = (
		<>
			{rows(things.content)}
			{all ? (
				<>
					{groups(things.here, "here")}
					{things.aboveCount ? (
						<Fold sub folderResource={folder} id={`${key}:above`} title={t("above")} count={things.aboveCount}>
							<div style={indent(base + 1)}>{groups(things.above, "above", 1)}</div>
						</Fold>
					) : null}
					{things.hidden.length ? (
						<Fold sub id={`${key}:hidden`} title={t("hidden")} count={things.hidden.length}>
							{rows(things.hidden, 1)}
						</Fold>
					) : null}
				</>
			) : null}
		</>
	);
	if (session) return count ? content : <div className={styles.note}>{t("empty")}</div>;
	return (
		<Fold id={key} title={t("resources")} count={count} sub={nested} folderResource={folder}>
			<div style={indent(base)}>{content}</div>
		</Fold>
	);
}
