import type { FacetSelf, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import {
	CheckIcon,
	FolderIcon,
	FolderOpenIcon,
	RowList,
	SwitchRow,
	useMessages,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute } from "@earendil-works/pi-roam/v1/web/chrome";
import { CodingRailActions, CodingRailRows, type RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { openModalRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useState } from "react";
import { messages } from "./messages.ts";
import styles from "./panel.module.css";
import type { Place } from "./panel.tsx";
import { section, tuning } from "./plugin.ts";
import { colors, type FolderStyle, folders, showColors, symbols, updateFolder } from "./settings.ts";

export function registerFolders(self: FacetSelf) {
	self.contribute(CodingRailRows, [{ kind: Project.name, icon: ProjectIcon }]);
	self.contribute(CodingRailActions, [
		{
			id: tuning.id("customize-folder"),
			title: messages.message("editFolder"),
			order: 74,
			icon: FolderIcon,
			appliesTo: (row) =>
				row.kind === "workspace" && row.workspaceKind === Project.name && row.presence.kind === "present",
			run: async (row) => openModalRoute(MeModalRoute, [section, row.workspace]),
		},
	]);
}

function ProjectIcon({ row }: { row: RailRow }) {
	const [enabled] = usePageSlot(showColors);
	const [all] = usePageSlot(folders);
	return <Glyph style={enabled ? all.find((s) => s.workspace === row.workspace) : undefined} />;
}

// The native disclosure still owns its chevron, hover, keyboard and expanded state.
function Glyph({ style }: { style?: FolderStyle }) {
	return (
		<span aria-hidden="true" className={styles.glyph} data-tuning-color={style?.color ?? "plain"}>
			{style?.symbol ? (
				<span className={styles.symbol}>{style.symbol}</span>
			) : (
				<>
					<FolderIcon />
					<FolderOpenIcon />
				</>
			)}
		</span>
	);
}

export function FolderEditor({ projects, selected, status }: { projects: Place[]; selected?: string; status: string }) {
	const { t } = useMessages(messages);
	const [enabled, setEnabled] = usePageSlot(showColors);
	const [choice, choose] = useState(selected);
	const current = projects.find((p) => p.id === choice) ?? projects[0];
	return (
		<>
			<RowList>
				<SwitchRow
					data={{ "data-tuning-folders": "" }}
					Icon={FolderIcon}
					label={t("folders")}
					checked={enabled}
					onChange={setEnabled}
				/>
			</RowList>
			{enabled ? (
				current ? (
					<div className={styles.editor}>
						<div className={styles.preview}>
							<ProjectPreview id={current.id} />
							<select
								data-tuning-project=""
								aria-label={t("project")}
								value={current.id}
								onChange={(event) => choose(event.target.value)}
							>
								{projects.map((p) => (
									<option key={p.id} value={p.id}>
										{p.title}
									</option>
								))}
							</select>
						</div>
						<Palette workspace={current.id} />
					</div>
				) : (
					<p className={styles.hint}>
						{t(status === "ready" ? "empty" : status === "loading" ? "loading" : "unavailable")}
					</p>
				)
			) : null}
		</>
	);
}

function ProjectPreview({ id }: { id: WorkspaceId }) {
	const [all] = usePageSlot(folders);
	return <Glyph style={all.find((s) => s.workspace === id)} />;
}

const iconLabels = {
	"": "plain",
	"💻": "laptop",
	"🛠️": "tools",
	"🧪": "lab",
	"🏠": "home",
	"☁️": "cloud",
	"🚀": "rocket",
	"🎨": "art",
	"🎮": "games",
	"🖨️": "printer",
	"📦": "box",
	"⭐": "star",
} as const;

function Palette({ workspace }: { workspace: WorkspaceId }) {
	const { t } = useMessages(messages);
	const [all, set] = usePageSlot(folders);
	const current = all.find((s) => s.workspace === workspace);
	const color = current?.color ?? "plain";
	const symbol = current?.symbol ?? "";
	function save(next: Pick<FolderStyle, "color" | "symbol">) {
		set((prev) => updateFolder(prev, { workspace, ...next }));
	}
	return (
		<>
			<fieldset className={styles.picker}>
				<legend>{t("color")}</legend>
				{colors.map((c) => (
					<button
						type="button"
						title={t(c)}
						aria-label={t(c)}
						key={c}
						aria-pressed={c === color}
						className={styles.choice}
						data-tuning-color={c}
						onClick={() => save({ color: c, symbol })}
					>
						<span className={styles.swatch}>{c === color ? <CheckIcon /> : null}</span>
					</button>
				))}
			</fieldset>
			<fieldset className={styles.picker}>
				<legend>{t("icon")}</legend>
				{symbols.map((s) => (
					<button
						type="button"
						key={s}
						aria-label={t(iconLabels[s])}
						title={t(iconLabels[s])}
						aria-pressed={s === symbol}
						className={styles.choice}
						data-tuning-icon={s}
						onClick={() => save({ color, symbol: s })}
					>
						{s || <FolderIcon />}
					</button>
				))}
			</fieldset>
			{current ? (
				<button
					type="button"
					data-tuning-clear=""
					className={styles.minor}
					onClick={() => save({ color: "plain", symbol: "" })}
				>
					{t("clear")}
				</button>
			) : null}
		</>
	);
}
