import {
	FolderIcon,
	MenuBookIcon,
	RowList,
	SwitchRow,
	useMessages,
	usePageSlot,
	VisibilityOffIcon,
} from "@earendil-works/pi-roam/v1/web";
import { type ReactNode, useMemo, useState } from "react";
import panel from "../panel.module.css";
import { useAccount, useSetting } from "../sync/connection.ts";
import { same } from "../sync/profile.ts";
import { IndexTitle } from "./controls.tsx";
import crumbs from "./crumbs.module.css";
import styles from "./editor.module.css";
import { readingLabels } from "./labels.ts";
import { hasBookmarks, hasIndex, type Reading, times, toggleIndex, withBookmarks, withResume } from "./options.ts";
import { stableReading } from "./stable.ts";

export function ReadingEditor() {
	const [stable, setStable] = usePageSlot(stableReading);
	const [saved, save] = useSetting("reading");
	const { profile, saving } = useAccount();
	// Never apply an old preview to a new profile or over another device's changes.
	const key = [
		stable,
		!!profile,
		saved.mode,
		saved.marks,
		saved.resume,
		saved.breadcrumbs,
		saved.times,
		saved.zen,
	].join();
	return (
		<Editor
			key={key}
			stable={stable}
			saved={saved}
			saving={saving}
			apply={(options, next) => {
				if (stable !== next) setStable(next);
				if (!same(saved, options)) save((current) => (same(current, saved) ? options : current));
			}}
		/>
	);
}

function Editor({
	saved,
	saving,
	apply,
	stable,
}: {
	stable: boolean;
	saved: Reading;
	saving: boolean;
	apply: (next: Reading, stable: boolean) => void;
}) {
	const { t } = useMessages(readingLabels);
	const [hold, setHold] = useState(stable);
	const [options, set] = useState(saved);
	const change = (patch: Partial<Reading>) => set((current) => ({ ...current, ...patch }));
	return (
		<section data-tuning-reading-editor="">
			<h3>{t("title")}</h3>
			<div className={panel.editor}>
				<fieldset className={`${panel.widths} ${styles.choices}`}>
					<legend className={panel.hint}>{t("times")}</legend>
					{times.map((value) => (
						<button
							key={value}
							type="button"
							data-tuning-reading-times={value}
							aria-pressed={options.times === value}
							onClick={() => change({ times: value })}
						>
							{t(value)}
						</button>
					))}
				</fieldset>
				{options.times === "hover" ? <p className={panel.hint}>{t("hoverHint")}</p> : null}
				<div className={styles.layout}>
					<RowList>
						<SwitchRow
							Icon={MenuBookIcon}
							data={{ "data-tuning-reading-index": "" }}
							checked={hasIndex(options)}
							onChange={(on) => change({ mode: toggleIndex(saved, on) })}
							label={t("outline")}
							description={t("outlineHint")}
						/>
						{hasIndex(options) && (
							<SwitchRow
								Icon={MenuBookIcon}
								data={{ "data-tuning-reading-marks": "" }}
								checked={hasBookmarks(options)}
								onChange={(on) => set((current) => withBookmarks(current, on))}
								label={t("marks")}
								description={t("marksHint")}
							/>
						)}
						<SwitchRow
							Icon={MenuBookIcon}
							data={{ "data-tuning-reading-stable": "" }}
							checked={hold}
							onChange={setHold}
							label={t("stable")}
							description={t("stableHint")}
						/>
						<SwitchRow
							Icon={MenuBookIcon}
							data={{ "data-tuning-reading-resume": "" }}
							checked={options.resume === true}
							onChange={(on) => set((current) => withResume(current, on))}
							label={t("resume")}
							description={t("resumeHint")}
						/>
						<SwitchRow
							Icon={FolderIcon}
							data={{ "data-tuning-reading-breadcrumbs": "" }}
							checked={options.breadcrumbs}
							onChange={(breadcrumbs) => change({ breadcrumbs })}
							label={t("breadcrumbs")}
							description={t("breadcrumbsHint")}
						/>
						<SwitchRow
							Icon={VisibilityOffIcon}
							data={{ "data-tuning-reading-zen": "" }}
							checked={options.zen}
							onChange={(zen) => change({ zen })}
							label={t("zen")}
							description={t("zenHint")}
						/>
					</RowList>
					<Preview options={options} />
				</div>
				{hold !== stable || !same(saved, options) ? (
					<div className={styles.actions}>
						<button
							type="button"
							className={panel.minor}
							data-tuning-reading-cancel=""
							onClick={() => {
								set(saved);
								setHold(stable);
							}}
						>
							{t("cancel")}
						</button>
						<button
							type="button"
							className={`${panel.minor} ${styles.apply}`}
							data-tuning-reading-apply=""
							disabled={saving}
							onClick={() => apply(options, hold)}
						>
							{t("apply")}
						</button>
					</div>
				) : null}
			</div>
		</section>
	);
}

const questions = [
	{ question: "departure", answer: "station" },
	{ question: "arrival", answer: "destination" },
] as const;

function Preview({ options }: { options: Reading }) {
	const { t, locale } = useMessages(readingLabels);
	const navigate = hasIndex(options);
	const [current, select] = useState(0);
	const departure = t("departure"),
		destination = t("destination");
	const marks = useMemo(
		() => ({
			load: async () => [
				{ id: 0, kind: "question" as const, title: departure },
				{ id: 1, kind: "answer" as const, title: destination },
			],
			jump: select,
		}),
		[departure, destination],
	);
	const clock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
	const at = (minute: number) => {
		const time = new Date(Date.UTC(2025, 0, 1, 9, minute));
		return <time dateTime={time.toISOString()}>{clock.format(time)}</time>;
	};
	return (
		<div className={styles.sample} data-tuning-reading-preview="">
			<div className={panel.hint}>{t("preview")}</div>
			{(options.breadcrumbs || navigate) && (
				<div className={`${crumbs.path} ${styles.path}`}>
					{options.breadcrumbs && (
						<span>
							{t("global")} › {t("folder")} ›{" "}
						</span>
					)}
					{navigate ? (
						<IndexTitle
							label={t("session")}
							target={{
								current,
								go: select,
								marks: hasBookmarks(options) ? marks : undefined,
								index: {
									questions: questions.map(({ question }, id) => ({ title: t(question), id })),
									loading: false,
									failed: false,
									more: false,
									load: () => {},
								},
							}}
						/>
					) : (
						<strong>{t("session")}</strong>
					)}
				</div>
			)}
			{questions.map(({ question, answer }, i) => (
				<div key={question} className={styles.turn} data-current={(navigate && i === current) || undefined}>
					<Message text={t(question)} display={options.times} time={at(2 * i)} />
					{!i ? (
						<details key={String(options.zen)} open={!options.zen}>
							<summary>{t("tool")}</summary>
							<code>{t("file")}</code>
						</details>
					) : null}
					<Message text={t(answer)} display={options.times} time={at(2 * i + 1)} />
				</div>
			))}
		</div>
	);
}

function Message({ text, display, time }: { text: string; display: Reading["times"]; time: ReactNode }) {
	const [pinned, pin] = useState(false);
	const content = (
		<>
			{text}
			{display === "native" ? null : time}
		</>
	);
	return display === "hover" ? (
		<button type="button" className={styles.message} aria-pressed={pinned} onClick={() => pin(!pinned)}>
			{content}
		</button>
	) : (
		<div className={styles.message}>{content}</div>
	);
}
