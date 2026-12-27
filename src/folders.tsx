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
import { type KeyboardEvent, useState } from "react";
import { useShown } from "./assistant/overlay.ts";
import { messages } from "./messages.ts";
import { categories, colors, lineIcons, matchingSymbols, paletteMessages, symbols, tint } from "./palette.ts";
import styles from "./panel.module.css";
import type { Place } from "./places.ts";
import { section, tuning } from "./plugin.ts";
import { type FolderStyle, folders, showColors, updateFolder } from "./settings.ts";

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
			run: async (row) => openModalRoute(MeModalRoute, [section, "sidebar", row.workspace]),
		},
	]);
}

function ProjectIcon({ row }: { row: RailRow }) {
	const enabled = useShown("showColors", usePageSlot(showColors)[0]);
	const all = useShown("folders", usePageSlot(folders)[0]);
	return <Glyph style={enabled ? all.find((s) => s.workspace === row.workspace) : undefined} />;
}

// The native disclosure still owns its chevron, hover, keyboard and expanded state.
export function Glyph({ style }: { style?: FolderStyle }) {
	const color = style?.color ?? "plain";
	return (
		<span aria-hidden="true" className={styles.glyph} data-tuning-color={color} style={tint(color)}>
			{style?.symbol ? (
				<SymbolIcon symbol={style.symbol} />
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
						<Palette workspace={current.id} key={current.id} />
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

function SymbolIcon({ symbol }: { symbol: string }) {
	const Icon = lineIcons.get(symbol);
	return Icon ? (
		<span className={styles.lineIcon}>
			<Icon />
		</span>
	) : (
		<span className={styles.symbol}>{symbol}</span>
	);
}

// One tab stop per grid. Arrow keys move focus, Enter or Space commits a choice.
function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
	const button = event.currentTarget;
	const grid = button.parentElement;
	if (!grid || event.altKey || event.ctrlKey || event.metaKey) return;
	const buttons = Array.from(grid.querySelectorAll("button"));
	const index = buttons.indexOf(button);
	const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
	let next: number;
	switch (event.key) {
		case "ArrowLeft":
			next = index - 1;
			break;
		case "ArrowRight":
			next = index + 1;
			break;
		case "ArrowUp":
			next = index - columns;
			break;
		case "ArrowDown":
			next = index + columns;
			break;
		case "Home":
			next = 0;
			break;
		case "End":
			next = buttons.length - 1;
			break;
		default:
			return;
	}
	event.preventDefault();
	buttons[Math.max(0, Math.min(next, buttons.length - 1))]?.focus();
}

function Palette({ workspace }: { workspace: WorkspaceId }) {
	const { t, locale } = useMessages(messages);
	const { t: label } = useMessages(paletteMessages);
	const [all, set] = usePageSlot(folders);
	const [group, setGroup] = useState("all");
	const [query, setQuery] = useState("");
	const current = all.find((s) => s.workspace === workspace);
	const color = current?.color ?? "plain";
	const symbol = current?.symbol ?? "";
	const matches = matchingSymbols(group, query);
	const focus = matches.find((id) => id === symbol) ?? matches[0];
	function save(next: Pick<FolderStyle, "color" | "symbol">) {
		set((prev) => updateFolder(prev, { workspace, ...next }));
	}
	return (
		<>
			<fieldset className={styles.picker}>
				<legend>
					{t("color")} · {color === "plain" ? t("plain") : label(color)}
				</legend>
				<div className={styles.grid}>
					{colors.map((c) => {
						const name = c === "plain" ? t("plain") : label(c);
						return (
							<button
								type="button"
								title={name}
								aria-label={name}
								key={c}
								aria-pressed={c === color}
								tabIndex={c === color ? 0 : -1}
								onKeyDown={moveFocus}
								className={styles.choice}
								data-tuning-color={c}
								style={tint(c)}
								onClick={() => save({ color: c, symbol })}
							>
								<span className={styles.swatch}>{c === color ? <CheckIcon /> : null}</span>
							</button>
						);
					})}
				</div>
			</fieldset>
			<fieldset className={styles.picker}>
				<legend>
					{t("icon")} · {symbol ? label(symbol) : t("plain")}
				</legend>
				<div className={styles.filters}>
					<button
						type="button"
						className={styles.choice}
						aria-pressed={!symbol}
						aria-label={t("plain")}
						title={t("plain")}
						data-tuning-icon=""
						onClick={() => save({ color, symbol: "" })}
					>
						<FolderIcon />
					</button>
					<select
						data-tuning-category=""
						aria-label={t("category")}
						value={group}
						onChange={(e) => setGroup(e.target.value)}
					>
						<option value="all">
							{t("all")} ({(symbols.length - 1).toLocaleString(locale)})
						</option>
						{categories.map((id) => (
							<option key={id} value={id}>
								{t(id)}
							</option>
						))}
					</select>
					<input
						type="search"
						data-tuning-search=""
						aria-label={t("findIcon")}
						placeholder={t("findIcon")}
						value={query}
						onChange={(e) => setQuery(e.target.value)}
					/>
				</div>
				{matches.length ? (
					<div
						className={`${styles.grid} ${styles.icons}`}
						data-tuning-icons=""
						key={`${group}:${query}`}
						style={tint(color)}
					>
						{matches.map((id) => {
							const name = label(id);
							return (
								<button
									type="button"
									key={id}
									aria-label={name}
									title={name}
									aria-pressed={id === symbol}
									tabIndex={id === focus ? 0 : -1}
									onKeyDown={moveFocus}
									className={styles.choice}
									data-tuning-icon={id}
									onClick={() => save({ color, symbol: id })}
								>
									<SymbolIcon symbol={id} />
								</button>
							);
						})}
					</div>
				) : (
					<output className={styles.hint}>{t("noIcons")}</output>
				)}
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
