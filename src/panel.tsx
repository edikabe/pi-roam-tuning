import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	Apps,
	DockToRightIcon,
	KeyboardCommandKeyIcon,
	RestartAltIcon,
	RowList,
	SwitchRow,
	useMe,
	useMessages,
	useRegistry,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import type { PreferenceSectionProps } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import { AppearanceEditor, Highlight, TypographyEditor } from "./appearance/editor.tsx";
import { choice, defaults } from "./appearance/options.ts";
import { AssistantSettings } from "./assistant/controls.tsx";
import { DockEditor } from "./dock.tsx";
import { FolderEditor } from "./folders.tsx";
import { messages } from "./messages.ts";
import { navigation } from "./navigation.ts";
import { OrganizationEditor } from "./organization/editor.tsx";
import styles from "./panel.module.css";
import { usePlaces } from "./places.ts";
import { RailOptions } from "./rail/options.tsx";
import { PulseOptions } from "./rail/pulse-view.tsx";
import { ReadingEditor } from "./reading/editor.tsx";
import { useReset } from "./settings.ts";
import { useAccount, useSetting } from "./sync/connection.ts";
import { SyncEditor, SyncStatus } from "./sync/editor.tsx";
import { syncMessages } from "./sync/messages.ts";
import { TerminalSetting } from "./terminal-view.tsx";
import { WidthEditor } from "./width.tsx";

export function SidebarSetting({ global = false }: { global?: boolean }) {
	const { t } = useMessages(messages);
	const [checked, set] = useSetting("sidebar");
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
	const [on, set] = useSetting("showCommands");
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
	const { profile, status, saving } = useAccount();
	// Reset also discards a pending preview when the saved settings are already native.
	const [readingPreview, discardPreview] = useState(0);
	const { available, active, project } = navigation(piece, coding, owner, root !== undefined);
	// A row's direct link should show its palette immediately, including in the phone sheet.
	const palette = root ? <PlacesEditor root={root} selected={project} key={project} dock={false} /> : null;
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
				<SyncStatus />
				{!coding ? (
					<p className={styles.hint} data-tuning-no-coding="">
						{t("noCoding")}
					</p>
				) : null}
			</div>
			<div
				data-tuning-section={active}
				className={styles.section}
				key={active}
				inert={status !== "ready" && active !== "sync" && active !== "assistant"}
			>
				{active === "sync" ? <SyncEditor /> : null}
				{active === "appearance" ? <AppearanceEditor /> : null}
				{active === "assistant" ? (
					<AssistantSettings coding={coding} owner={owner} rootVisible={root !== undefined} />
				) : null}
				{active === "typography" ? <TypographyEditor coding={coding} /> : null}
				{active === "conversations" ? (
					<>
						<WidthEditor />

						<Highlight area="conversations" />
						<ReadingEditor key={readingPreview} />
					</>
				) : null}
				{active === "sidebar" ? (
					<>
						{project ? palette : null}
						{owner ? (
							<RowList>
								<SidebarSetting />
							</RowList>
						) : null}
						<Highlight area="sidebar" />
						<RailOptions />
						<PulseOptions />
						<OrganizationEditor />
						{!project ? palette : null}
					</>
				) : null}
				{active === "tweaks" ? <TerminalSetting /> : null}
				{active === "dock" ? (
					<>
						{root ? <PlacesEditor root={root} dock /> : null}
						<CommandSetting />
					</>
				) : null}
			</div>
			{active !== "sync" ? (
				<Restore
					key={`reset-${active}-${!!profile}`}
					onReset={() => discardPreview((current) => current + 1)}
					disabled={status !== "ready" || saving}
					showLook={active === "appearance" || active === "typography"}
				/>
			) : null}
		</div>
	);
}

function PlacesEditor({ root, selected, dock }: { root: WorkspaceId; selected?: string; dock: boolean }) {
	const { locale } = useMessages(messages);
	const { targets, global, status } = usePlaces(root);
	targets.sort((a, b) => a.title.localeCompare(b.title, locale));
	if (dock) {
		// The optional Spaces integration only extends personal styles, not resource sources.
		const projects = targets.filter((p) => p.type === "project");
		return <DockEditor sources={global ? [global, ...projects] : projects} />;
	}
	return (
		<section>
			<FolderEditor targets={targets} selected={selected} status={status} />
		</section>
	);
}

function Restore({ showLook, disabled, onReset }: { showLook: boolean; disabled: boolean; onReset: () => void }) {
	const { profile } = useAccount();
	const { t: sync } = useMessages(syncMessages);
	const { t } = useMessages(messages);
	const reset = useReset();
	const [, setLook] = useSetting("appearance");
	// A reset must be confirmed against the profile the person saw, not a later remote edit.
	const [asked, confirm] = useState<{ action: "look" | "all"; profile: typeof profile }>();
	const ask = asked?.profile === profile ? asked.action : undefined;
	const setAsk = (action: "look" | "all" | null) => confirm(action ? { action, profile } : undefined);
	return (
		<div className={styles.reset}>
			{ask ? (
				<>
					<span>
						{profile
							? sync(ask === "look" ? "resetLook" : "resetAll")
							: t(ask === "look" ? "resetLookAsk" : "resetAsk")}
					</span>
					<button type="button" data-tuning-cancel="" onClick={() => setAsk(null)}>
						{t("cancel")}
					</button>
					<button
						type="button"
						data-tuning-confirm=""
						disabled={disabled}
						onClick={() => {
							if (ask === "look") setLook(defaults);
							else {
								onReset();
								void reset();
							}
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
