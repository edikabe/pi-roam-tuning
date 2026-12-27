import { PI_WORKSPACE, type RolePlaceRow, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp, Project } from "@earendil-works/pi-roam/v1/coding";
import {
	Apps,
	DockToRightIcon,
	KeyboardCommandKeyIcon,
	RestartAltIcon,
	RowList,
	SwitchRow,
	useMe,
	useMessages,
	useNames,
	usePageSlot,
	useRegistry,
	useRolePlaces,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import type { PreferenceSectionProps } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import { AppearanceEditor, Highlight, TypographyEditor } from "./appearance/editor.tsx";
import { appearance, choice, defaults } from "./appearance/options.ts";
import { DockEditor } from "./dock.tsx";
import { FolderEditor } from "./folders.tsx";
import { messages } from "./messages.ts";
import { navigation } from "./navigation.ts";
import styles from "./panel.module.css";
import { showCommands, sidebar, useReset } from "./settings.ts";

import { WidthEditor } from "./width.tsx";

export type Place = { id: WorkspaceId; title: string };
export function SidebarSetting({ global = false }: { global?: boolean }) {
	const { t } = useMessages(messages);
	const [checked, set] = usePageSlot(sidebar);
	return (
		<SwitchRow
			Icon={DockToRightIcon}
			data={{ "data-tuning-setting": "plugins-sidebar" }}
			checked={checked}
			onChange={set}
			label={t("label")}
			description={t(global ? "hint" : "desktop")}
		/>
	);
}

function CommandSetting() {
	const { t } = useMessages(messages);
	const me = useMe();
	const [on, set] = usePageSlot(showCommands);
	if (me?.kind !== "person" || !me.owner) return null;
	return (
		<section>
			<h3>{t("commandMenu")}</h3>
			<RowList>
				<SwitchRow
					Icon={KeyboardCommandKeyIcon}
					data={{ "data-tuning-commands": "" }}
					checked={on}
					onChange={set}
					label={t("showCommands")}
					description={t("commandHint")}
				/>
			</RowList>
		</section>
	);
}

export function Panel(props: PreferenceSectionProps) {
	const apps = useRegistry(Apps);
	return apps?.byId.has(CodingApp) ? <CodingPreferences {...props} /> : <Preferences {...props} coding={false} />;
}

function CodingPreferences(props: PreferenceSectionProps) {
	const { t } = useMessages(messages);
	const pi = useWorkspace(PI_WORKSPACE, ["info"]);
	if (pi.kind === "loading") return <p>{t("loading")}</p>;
	// Never query places if the root is not visible.
	return <Preferences {...props} coding root={pi.kind === "ready" ? pi.held.data.info.workspace : undefined} />;
}

function Preferences({
	piece,
	onPiece,
	coding,
	root,
}: PreferenceSectionProps & { coding: boolean; root?: WorkspaceId }) {
	const { t } = useMessages(messages);
	const me = useMe();
	const owner = me?.kind === "person" && me.owner;
	const { available, active, project } = navigation(piece, coding, owner, root !== undefined);
	function change(raw: string) {
		const next = choice(available, raw);
		if (next && next !== active) onPiece(next === "appearance" ? [] : [next], "replace");
	}
	return (
		<div data-tuning-panel="" className={styles.panel}>
			<div>
				<nav className={styles.tabs} aria-label={t("sections")}>
					{available.map((tab) => (
						<button
							type="button"
							data-tuning-tab={tab}
							key={tab}
							aria-current={tab === active ? "page" : undefined}
							onClick={() => change(tab)}
						>
							{t(tab === "dock" ? "shortcuts" : tab)}
						</button>
					))}
				</nav>
				<select
					className={styles.jump}
					data-tuning-jump=""
					aria-label={t("sections")}
					value={active}
					onChange={(event) => change(event.target.value)}
				>
					{available.map((tab) => (
						<option key={tab} value={tab}>
							{t(tab === "dock" ? "shortcuts" : tab)}
						</option>
					))}
				</select>
				<p className={styles.hint}>{t("device")}</p>
				{!coding ? (
					<p className={styles.hint} data-tuning-no-coding="">
						{t("noCoding")}
					</p>
				) : null}
			</div>
			<div data-tuning-section={active} className={styles.section} key={active}>
				{active === "appearance" ? <AppearanceEditor /> : null}
				{active === "typography" ? <TypographyEditor coding={coding} /> : null}
				{active === "conversations" ? (
					<>
						<WidthEditor />
						<Highlight area="conversations" />
					</>
				) : null}
				{active === "sidebar" ? (
					<>
						{owner ? (
							<RowList>
								<SidebarSetting />
							</RowList>
						) : null}
						<Highlight area="sidebar" />
						{root ? <PlacesEditor root={root} selected={project} key={project} dock={false} /> : null}
					</>
				) : null}
				{active === "dock" ? (
					<>
						{root ? <PlacesEditor root={root} dock /> : null}
						<CommandSetting />
					</>
				) : null}
			</div>
			<Restore key={`reset-${active}`} showLook={active === "appearance" || active === "typography"} />
		</div>
	);
}

function PlacesEditor({ root, selected, dock }: { root: WorkspaceId; selected?: string; dock: boolean }) {
	const { locale } = useMessages(messages);
	const names = useNames();
	const places = useRolePlaces(root, { containers: true });
	function place(row: RolePlaceRow): Place {
		return {
			id: row.workspace,
			title:
				row.path.length > 1
					? row.path
							.slice(1)
							.map((p) => p.name)
							.join(" › ")
					: names.place(row.kind, row.name),
		};
	}
	const projects =
		places.kind === "ready"
			? places.rows
					.filter((r) => r.kind === Project.name)
					.map(place)
					.sort((a, b) => a.title.localeCompare(b.title, locale))
			: [];
	const global = places.kind === "ready" ? places.rows.find((r) => r.workspace === root) : undefined;
	const sources = global ? [place(global), ...projects] : projects;
	return dock ? (
		<DockEditor sources={sources} />
	) : (
		<section>
			<FolderEditor projects={projects} selected={selected} status={places.kind} />
		</section>
	);
}

function Restore({ showLook }: { showLook: boolean }) {
	const { t } = useMessages(messages);
	const reset = useReset();
	const [, setLook] = usePageSlot(appearance);
	const [ask, setAsk] = useState<"look" | "all" | null>(null);
	return (
		<div className={styles.reset}>
			{ask ? (
				<>
					<span>{t(ask === "look" ? "resetLookAsk" : "resetAsk")}</span>
					<button type="button" data-tuning-cancel="" onClick={() => setAsk(null)}>
						{t("cancel")}
					</button>
					<button
						type="button"
						data-tuning-confirm=""
						onClick={() => {
							if (ask === "look") setLook(defaults);
							else reset();
							setAsk(null);
						}}
					>
						{t("resetNow")}
					</button>
				</>
			) : (
				<>
					{showLook ? (
						<button type="button" data-tuning-reset-look="" onClick={() => setAsk("look")}>
							<RestartAltIcon />
							{t("resetLook")}
						</button>
					) : null}
					<button type="button" data-tuning-reset="" onClick={() => setAsk("all")}>
						<RestartAltIcon />
						{t("reset")}
					</button>
				</>
			)}
		</div>
	);
}
