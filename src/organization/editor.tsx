import {
	ArrowDownwardIcon,
	ArrowUpwardIcon,
	ChevronRightIcon,
	FolderIcon,
	LayersIcon,
	ShapesIcon,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import { type CSSProperties, useState } from "react";
import panel from "../panel.module.css";
import { useRailToggle } from "../settings.ts";
import { useSetting } from "../sync/connection.ts";
import { same } from "../sync/profile.ts";
import columns from "./columns.module.css";
import styles from "./editor.module.css";
import { groupMessages } from "./messages.ts";
import {
	foldResourcesByDefault,
	indentation,
	indentPixels,
	move,
	type Organization,
	ordered,
	type Section,
	showBubbles,
	toggle,
} from "./options.ts";

type Draft = { base: Organization; options: Organization };
export function OrganizationEditor() {
	const { t } = useMessages(groupMessages);

	const [aligned] = useRailToggle("alignSessions");
	const [saved, save] = useSetting("organization");
	const [draft, setDraft] = useState<Draft>();
	const [drag, setDrag] = useState<Section>();
	const options = draft && same(saved, draft.base) ? draft.options : saved;
	const changed = !same(saved, options);
	const order = ordered(options.order);
	const change = (patch: Partial<Organization>) => setDraft({ base: saved, options: { ...options, ...patch } });
	function apply() {
		save(options);
		setDraft(undefined);
	}
	return (
		<section data-tuning-organization="">
			<h3>{t("title")}</h3>
			<div className={styles.modes}>
				{(["native", "grouped"] as const).map((mode) => (
					<button
						type="button"
						data-tuning-mode={mode}
						key={mode}
						aria-pressed={options.grouped === (mode === "grouped")}
						onClick={() => change({ grouped: mode === "grouped" })}
					>
						{t(mode)}
					</button>
				))}
			</div>
			{options.grouped ? (
				<div className={panel.editor}>
					<p className={panel.hint}>{t("hint")}</p>
					<div className={styles.layout}>
						<div>
							{order.map((key, i) => (
								<fieldset
									key={key}
									className={styles.row}
									aria-label={t(key)}
									data-tuning-option={key}
									draggable
									onDragStart={(e) => {
										setDrag(key);
										e.dataTransfer.effectAllowed = "move";
										e.dataTransfer.setData("text/plain", key);
									}}
									onDragEnd={() => setDrag(undefined)}
									onDragOver={(e) => {
										if (drag) e.preventDefault();
									}}
									onDrop={(e) => {
										if (drag) {
											e.preventDefault();
											change({ order: move(order, drag, key) });
											setDrag(undefined);
										}
									}}
								>
									<span className={styles.handle} aria-hidden="true">
										⠿
									</span>
									<label>
										<input
											type="checkbox"
											checked={!options.hidden.includes(key)}
											onChange={() => change({ hidden: toggle(options.hidden, key) })}
										/>
										{t(key)}
									</label>
									{(["up", "down"] as const).map((direction) => {
										const target = order[i + (direction === "up" ? -1 : 1)];
										return (
											<button
												key={direction}
												type="button"
												data-tuning-shift={direction}
												aria-label={`${t(direction)} · ${t(key)}`}
												disabled={!target}
												onClick={() => change({ order: move(order, key, target) })}
											>
												{direction === "up" ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
											</button>
										);
									})}
								</fieldset>
							))}
							<IndentControl value={indentPixels(options)} change={(indent) => change({ indent })} />
							<label className={styles.setting}>
								<input
									type="checkbox"
									data-tuning-layout="insetFolders"
									checked={options.insetFolders !== false}
									onChange={(e) => change({ insetFolders: e.currentTarget.checked })}
								/>
								{t("insetFolders")}
							</label>
						</div>
						<Sample key={String(foldResourcesByDefault(options))} options={options} aligned={aligned} />
					</div>
					{(["counts", "bubbles", "hideEmpty", "foldResources", "remember", "compact"] as const).map((key) =>
						key === "bubbles" && !aligned ? null : (
							<label key={key} className={styles.setting}>
								<input
									type="checkbox"
									data-tuning-layout={key}
									checked={options[key] ?? true}
									onChange={() => change({ [key]: !(options[key] ?? true) })}
								/>
								{t(key)}
							</label>
						),
					)}
					{!options.hidden.includes("favorites") ? <p className={panel.hint}>{t("favoriteHint")}</p> : null}
					<p className={panel.hint}>{t("privacy")}</p>
				</div>
			) : null}
			{changed ? (
				<div className={styles.buttons}>
					<button
						className={panel.minor}
						type="button"
						data-tuning-cancel-layout=""
						onClick={() => setDraft(undefined)}
					>
						{t("cancel")}
					</button>
					<button className={styles.apply} type="button" data-tuning-apply-layout="" onClick={apply}>
						{t("apply")}
					</button>
				</div>
			) : null}
		</section>
	);
}
function IndentControl({ value, change }: { value: number; change: (pixels: number) => void }) {
	const { t, locale } = useMessages(groupMessages);
	const pixels = t("pixels", value.toLocaleString(locale));
	return (
		<div className={styles.indent}>
			<label>
				{t("indent")} <b>{pixels}</b>
				<input
					type="range"
					min={indentation.min}
					max={indentation.max}
					step={1}
					value={value}
					aria-valuetext={pixels}
					aria-label={t("indent")}
					data-tuning-layout="indent"
					onChange={(e) => change(e.currentTarget.valueAsNumber)}
				/>
			</label>
			<button
				type="button"
				className={panel.minor}
				disabled={value === indentation.initial}
				data-tuning-reset-indent=""
				onClick={() => change(indentation.initial)}
			>
				{t("resetIndent")}
			</button>
		</div>
	);
}
function Sample({ options, aligned }: { options: Organization; aligned: boolean }) {
	const { t, locale } = useMessages(groupMessages);
	const [closed, set] = useState<string[]>(() =>
		foldResourcesByDefault(options) ? ["archive", "nested", "above"] : ["archive"],
	);
	const [arrows] = useRailToggle("showChevrons");
	const examples = {
		favorites: "Tuning",
		recent: t("sampleSession"),
		sessions: t("sampleSession"),
		projects: "Tuning",
		spaces: t("sampleSpace"),
		resources: t("sampleThing"),
	};
	const bubble = aligned ? (
		<i aria-hidden="true" className={showBubbles(options, aligned) ? columns.bubble : undefined} />
	) : null;
	const open = (id: string) => !closed.includes(id);
	const header = (id: string, title: string) => (
		<button type="button" data-sample-fold={id} aria-expanded={open(id)} onClick={() => set(toggle(closed, id))}>
			<ChevronRightIcon />
			{title}
			{options.counts ? <small>{(1).toLocaleString(locale)}</small> : null}
		</button>
	);
	return (
		<div
			className={styles.sample}
			style={{ "--tuning-indent": `${indentPixels(options)}px` } as CSSProperties}
			data-arrows={arrows || undefined}
			data-inset-folders={options.insetFolders !== false || undefined}
			data-compact={options.compact || undefined}
			data-tuning-group-preview=""
		>
			<div className={panel.hint}>{t("preview")}</div>
			{ordered(options.order)
				.filter((k) => !options.hidden.includes(k))
				.map((k) => {
					const Icon =
						k === "spaces"
							? LayersIcon
							: k === "resources"
								? ShapesIcon
								: k === "projects" || k === "favorites"
									? FolderIcon
									: null;
					const folder = k === "projects" || k === "spaces";
					return (
						<div key={k} data-sample-group={k}>
							{header(k, t(k))}
							{open(k) ? (
								<div className={folder ? styles.branch : undefined}>
									<span>
										{folder ? <ChevronRightIcon /> : null}
										{Icon ? <Icon /> : bubble}
										{examples[k]}
									</span>
									{k === "projects" ? (
										<div className={styles.inside}>
											<span>
												{bubble}
												{t("sample")}
											</span>
											{header("nested", t("resources"))}
											{open("nested") ? (
												<div className={styles.inside}>
													{header("above", t("above"))}
													{open("above") ? (
														<div className={styles.inside}>
															<span>
																<ShapesIcon />
																{t("sampleThing")}
															</span>
														</div>
													) : null}
												</div>
											) : null}
										</div>
									) : null}
								</div>
							) : null}
						</div>
					);
				})}
			{header("archive", t("archive"))}
			{open("archive") ? (
				<span>
					{bubble}
					{t("sample")}
				</span>
			) : null}
		</div>
	);
}
