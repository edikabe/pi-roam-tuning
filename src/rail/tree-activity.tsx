import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import {
	createPortal,
	RowList,
	SwitchRow,
	useAction,
	useLocate,
	useMessages,
	usePageSlot,
	useSelection,
} from "@earendil-works/pi-roam/v1/web";
import { WorkingMark } from "@earendil-works/pi-roam/v1/web/transcript";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { messages } from "../messages.ts";
import { tuning } from "../plugin.ts";
import styles from "./tree-activity.module.css";
import { treeActivity } from "./unread.ts";
import { activeFolders, type Path, working } from "./working.ts";
export function ActivityOption() {
	const [on, set] = usePageSlot(treeActivity);
	const { t } = useMessages(messages);
	return (
		<RowList>
			<SwitchRow
				data={{ "data-tuning-tree-activity": "" }}
				label={t("treeActivity")}
				description={t("treeHint")}
				checked={on}
				onChange={set}
			/>
		</RowList>
	);
}
type Props = { root: WorkspaceId; marker: RefObject<HTMLSpanElement | null> };
export function TreeActivity(props: Props) {
	const [on] = usePageSlot(treeActivity);
	return on ? <Watch key={props.root} {...props} /> : null;
}
type Report = (id: WorkspaceId, path?: Path) => void;
function Locate({ id, report }: { id: WorkspaceId; report: Report }) {
	const location = useLocate({ kind: "workspace", workspace: id });
	const path = location.kind === "ready" ? location.path : undefined;
	useLayoutEffect(() => {
		if (!path) return;
		report(id, path);
		return () => report(id);
	}, [id, path, report]);
	return null;
}
const screen = tuning.id("tree-activity");
function Watch({ root, marker }: Props) {
	const list = useSelection(working, { workspace: root, screen });
	const action = useAction();
	useEffect(() => {
		if (list.kind === "ready" && list.rows.length && list.moreAfter && !action.pending && !action.error)
			void action.run(list.more);
	}, [list, action]);
	const [paths, setPaths] = useState(new Map<WorkspaceId, Path>());
	const report = useCallback<Report>(
		(id, path) =>
			setPaths((old) => {
				const next = new Map(old);
				if (path) next.set(id, path);
				else next.delete(id);
				return next;
			}),
		[],
	);
	if (list.kind !== "ready") return null;
	const rows = list.rows.filter((item) => item.parent !== root);
	const active = activeFolders(root, rows, paths);
	return (
		<>
			{rows.map(({ row }) => (
				<Locate key={row} id={row} report={report} />
			))}
			{active.size > 0 && <Marks root={root} marker={marker} active={active} />}
		</>
	);
}
// Limit portals to actual tree links in this rail, not pinned copies or Pulse shortcuts.
function Marks({ root, marker, active }: Props & { active: Set<string> }) {
	const label = useMessages(messages).t("treeWorking");
	const [links, setLinks] = useState<HTMLAnchorElement[]>([]);
	useLayoutEffect(() => {
		const rail = marker.current?.closest("[data-coding-rail]");
		if (!rail) return;
		const selector = `[data-coding-places="${CSS.escape(root)}"] [data-coding-item-of="place"] > * > a[data-coding-row]`;
		const refresh = () => setLinks(Array.from(rail.querySelectorAll<HTMLAnchorElement>(selector)));
		const observer = new MutationObserver((changes) => {
			if (
				changes.some(
					(c) =>
						c.type === "attributes" ||
						[...c.addedNodes, ...c.removedNodes].some(
							(n) =>
								n instanceof Element &&
								(n.matches("a[data-coding-row]") || n.querySelector("a[data-coding-row]")),
						),
				)
			)
				refresh();
		});
		observer.observe(rail, {
			subtree: true,
			childList: true,
			attributeFilter: ["data-coding-row", "data-coding-places"],
		});
		refresh();
		return () => observer.disconnect();
	}, [marker, root]);
	return (
		<>
			{links.map((link) => {
				const id = link.dataset.codingRow;
				// Coding places metadata between the access icon and the overflow menu.
				// Don't decorate unknown layouts, or replace the lock, menu or Pulse badge.
				if (!id || !active.has(id)) return null;
				const cell = link.nextElementSibling?.querySelector(
					":scope > span:not([data-coding-access]) > span:first-child:not([data-coding-status]):not(:has(button))",
				);
				return cell
					? createPortal(
							<span
								className={styles.mark}
								data-session-mark="working"
								role="img"
								title={label}
								aria-label={label}
								data-tuning-working={id}
							>
								<WorkingMark working />
							</span>,
							cell,
							id,
						)
					: null;
			})}
		</>
	);
}
