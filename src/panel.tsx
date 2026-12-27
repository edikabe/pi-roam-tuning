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
import { DockEditor } from "./dock.tsx";
import { FolderEditor } from "./folders.tsx";
import { messages } from "./messages.ts";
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
	const { t } = useMessages(messages);
	const apps = useRegistry(Apps);
	if (apps?.byId.has(CodingApp)) return <CodingPreferences {...props} />;
	return (
		<div className={styles.panel}>
			<CommandSetting />
			<p data-tuning-no-coding="">{t("noCoding")}</p>
		</div>
	);
}

function CodingPreferences({ piece }: PreferenceSectionProps) {
	const { t } = useMessages(messages);
	const pi = useWorkspace(PI_WORKSPACE, ["info"]);
	if (pi.kind === "loading") return <p>{t("loading")}</p>;
	// A guest without a visible root can still tune the reading width. Do not query places or resources.
	if (pi.kind !== "ready")
		return (
			<div data-tuning-panel="" className={styles.panel}>
				<p className={styles.hint}>{t("device")}</p>
				<CommandSetting />
				<WidthEditor />
				<Restore />
			</div>
		);
	return <Preferences root={pi.held.data.info.workspace} selected={piece[0]} key={piece[0]} />;
}

function Preferences({ root, selected }: { root: WorkspaceId; selected?: string }) {
	const { t, locale } = useMessages(messages);
	const names = useNames();
	const me = useMe();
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
	return (
		<div data-tuning-panel="" className={styles.panel}>
			<p className={styles.hint}>{t("device")}</p>
			{selected === "dock" ? <DockEditor sources={sources} /> : null}
			<section>
				<h3>{t("sidebar")}</h3>
				{me?.kind === "person" && me.owner ? (
					<RowList>
						<SidebarSetting />
					</RowList>
				) : null}
				<FolderEditor projects={projects} selected={selected} status={places.kind} />
			</section>
			<WidthEditor />
			<CommandSetting />
			{selected !== "dock" ? <DockEditor sources={sources} /> : null}
			<Restore />
		</div>
	);
}

function Restore() {
	const { t } = useMessages(messages);
	const reset = useReset();
	const [ask, setAsk] = useState(false);
	return (
		<div className={styles.reset}>
			{ask ? (
				<>
					<span>{t("resetAsk")}</span>
					<button type="button" data-tuning-cancel="" onClick={() => setAsk(false)}>
						{t("cancel")}
					</button>
					<button
						type="button"
						data-tuning-confirm=""
						onClick={() => {
							reset();
							setAsk(false);
						}}
					>
						{t("resetNow")}
					</button>
				</>
			) : (
				<button type="button" data-tuning-reset="" onClick={() => setAsk(true)}>
					<RestartAltIcon />
					{t("reset")}
				</button>
			)}
		</div>
	);
}
