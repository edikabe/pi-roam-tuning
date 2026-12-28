import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	CloseIcon,
	ForumIcon,
	useKindIcon,
	useLinks,
	useMessages,
	useNames,
	useRegistry,
	useTargetNames,
} from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { ThingPages } from "@earendil-works/pi-roam/v1/web/kit";
import { useSetting } from "../sync/connection.ts";
import { groupMessages } from "./messages.ts";
import { resolveFavorite } from "./model.ts";
import { changeFavorite, type Favorite } from "./options.ts";
import styles from "./tree.module.css";

// Only IDs persist. Resolve the name, place and address anew, never open an inert target.
export function useBookmarks(items: Favorite[], mode: RailModel["thingsShown"], removable: boolean) {
	const targets = useTargetNames({
		workspaces: items.flatMap((p) => (p.type === "workspace" ? [p.id] : [])),
		things: items.flatMap((p) => (p.type === "thing" && mode !== "none" ? [p.id] : [])),
	});
	const links = useLinks();
	const names = useNames();
	const kindIcon = useKindIcon();
	const pages = useRegistry(ThingPages);
	const { t } = useMessages(groupMessages);
	const [, save] = useSetting("favorites");
	return items
		.map((item) => {
			const entry = resolveFavorite(
				item,
				targets,
				mode,
				(kind) => !!pages?.get(kind)?.value.views.length,
				!removable,
			);
			if (!entry) return null;
			const Icon = entry.kind === SessionWorkspace.name ? ForumIcon : kindIcon(entry.kind);
			const name =
				entry.target.kind === "workspace"
					? names.place(entry.kind, entry.name)
					: names.thing(entry.kind, entry.name);
			const href = links.href(entry.target, { kind: "app", app: CodingApp });
			return (
				<div
					key={item.id}
					className={styles.bookmark}
					data-tuning-bookmark={item.id}
					data-tuning-bookmark-session={entry.kind === SessionWorkspace.name || undefined}
				>
					<a href={href} title={name}>
						<Icon />
						<span data-coding-row-name="">{name}</span>
					</a>
					{removable ? (
						<button
							type="button"
							title={t("remove")}
							aria-label={`${t("remove")} · ${name}`}
							onClick={() => save((list) => changeFavorite(list, item, false))}
						>
							<CloseIcon />
						</button>
					) : null}
				</div>
			);
		})
		.filter((row) => row !== null);
}
export function recentItems(recent: WorkspaceId[]): Favorite[] {
	return recent.map((id) => ({ type: "workspace", id }));
}
