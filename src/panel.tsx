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
	usePageSlot,
	useRegistry,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import type { PreferenceSectionProps } from "@earendil-works/pi-roam/v1/web/preferences";
import { useState } from "react";
import { AppearanceEditor, Highlight, TypographyEditor } from "./appearance/editor.tsx";
import { choice, defaults } from "./appearance/options.ts";
import { AssistantSettings } from "./assistant/controls.tsx";
import { DockEditor } from "./dock.tsx";
import { CategoryBack } from "./finder/back.tsx";
import { SettingsBrowser } from "./finder/browser.tsx";
import { openFolds } from "./finder/folds.ts";
import { Groups } from "./finder/groups.tsx";
import { lastSection, remembered } from "./finder/location.ts";
import { FolderEditor } from "./folders.tsx";
import { LinkSettings } from "./links/settings-view.tsx";
import { messages } from "./messages.ts";
import { navigation } from "./navigation.ts";
import { OrganizationEditor } from "./organization/editor.tsx";
import styles from "./panel.module.css";
import { usePlaces } from "./places.ts";
import { ManualUnreadOption, RailOptions } from "./rail/options.tsx";
import { hasPulse } from "./rail/pulse.ts";
import { PulseOptions } from "./rail/pulse-view.tsx";
import { ActivityOption } from "./rail/tree-activity.tsx";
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
		<div className={styles.single}>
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
		</div>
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
	const { available, active: route, project } = navigation(piece, coding, owner, root !== undefined);
	const pulse = hasPulse(useRegistry(CodingRailSections));
	const [, resetFolds] = usePageSlot(openFolds);
	const [last, remember] = usePageSlot(lastSection);
	// Read the hint only when the panel opens. A reset must not close the active editor.
	const [initial] = useState(last);
	const [home, setHome] = useState(false);
	const active = piece.length ? route : home ? undefined : remembered(available, initial);
	function back() {
		setHome(true);
		if (piece.length) onPiece([], "replace");
	}

	// A row's direct link should show its palette immediately, including in the phone sheet.
	const palette = root ? <PlacesEditor root={root} selected={project} key={project} dock={false} /> : null;
	const [direct, setDirect] = useState(0);
	function allCategories() {
		setDirect((value) => value + 1);
		back();
	}
	function directTab(raw: string) {
		setDirect((value) => value + 1);
		change(raw);
	}
	function change(raw: string) {
		const next = choice(available, raw);
		if (!next) return;
		remember(next);
		setHome(false);
		if (next !== active || project) onPiece([next], "replace");
	}
	return (
		<div data-tuning-panel="" className={styles.panel}>
			<SettingsBrowser
				key={direct}
				coding={coding}
				owner={owner}
				rootVisible={root !== undefined}
				available={available}
				active={active}
				change={change}
				back={back}
			/>
			{!coding && (
				<p className={styles.hint} data-tuning-no-coding="">
					{t("noCoding")}
				</p>
			)}
			{active && (
				<>
					<div>
						<nav className={styles.tabs} aria-label={t("sections")}>
							{available.map((tab) => (
								<button
									type="button"
									data-tuning-tab={tab}
									key={tab}
									aria-current={tab === active ? "page" : undefined}
									onClick={() => directTab(tab)}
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
							onChange={(event) => directTab(event.target.value)}
						>
							{available.map((tab) => (
								<option key={tab} value={tab}>
									{t(tab === "dock" ? "shortcuts" : tab)}
								</option>
							))}
						</select>
						<SyncStatus />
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
							<Groups
								items={[
									{
										id: "layout",
										title: t("layoutGroup"),
										hint: t("layoutSummary"),
										body: (
											<>
												<WidthEditor />
												<Highlight area="conversations" />
											</>
										),
									},
									{
										id: "reading",
										title: t("readingGroup"),
										hint: t("readingSummary"),
										body: <ReadingEditor key={readingPreview} />,
									},
								]}
							/>
						) : null}
						{active === "sidebar" ? (
							<Groups
								key={project}
								reveal={project && root ? "folders" : undefined}
								items={[
									{
										id: "activity",
										title: t("activityGroup"),
										hint: t(pulse ? "pulseSummary" : "activitySummary"),
										body: (
											<>
												<ActivityOption />
												<PulseOptions />
												<ManualUnreadOption />
												<Highlight area="sidebar" />
											</>
										),
									},
									palette && {
										id: "folders",
										title: t("folderGroup"),
										hint: t("folderSummary"),
										body: palette,
									},
									{
										id: "organization",
										title: t("organizationGroup"),
										hint: t("organizationSummary"),
										body: <OrganizationEditor />,
									},
									{
										id: "alignment",
										title: t("alignmentGroup"),
										hint: t("alignmentSummary"),
										body: <RailOptions />,
									},
								]}
							/>
						) : null}
						{active === "sidebar" && owner && (
							<div className={styles.single}>
								<RowList>
									<SidebarSetting />
								</RowList>
							</div>
						)}
						{active === "tweaks" ? (
							<>
								<TerminalSetting />
								<LinkSettings />
							</>
						) : null}
						{active === "dock" ? (
							<>
								{root ? <PlacesEditor root={root} dock /> : null}
								<CommandSetting />
							</>
						) : null}
					</div>
					<CategoryBack place="footer" onClick={allCategories} />
					{active !== "sync" ? (
						<Restore
							key={`reset-${active}-${!!profile}`}
							onReset={() => {
								remember("home");
								resetFolds([]);
								discardPreview((current) => current + 1);
							}}
							disabled={status !== "ready" || saving}
							showLook={active === "appearance" || active === "typography"}
						/>
					) : null}
				</>
			)}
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
