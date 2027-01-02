import { useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import type { TranscriptProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ComponentType, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Crumbs } from "./crumbs.tsx";
import { useQuestions } from "./feed.ts";
import { MarkButtons } from "./mark-buttons.tsx";
import { navigationLabels } from "./messages.ts";
import { locate, position } from "./navigation.ts";
import { hasBookmarks, hasIndex, type Reading } from "./options.ts";
import type { Question } from "./questions.ts";
import styles from "./reader.module.css";
import { useJump, useList, usePosition, useTapTime } from "./rows.ts";
import { guardHistory } from "./stability.ts";
import { stableReading } from "./stable.ts";
import { guardTyping } from "./typing.ts";
import { useBookmarks } from "./use-bookmarks.ts";
import { useResume } from "./use-resume.ts";
import { Details } from "./zen.tsx";

type Props = { native: ComponentType<TranscriptProps>; settings: Reading; source: TranscriptProps };
export function Reader({ native: Native, source, settings }: Props) {
	const { t } = useMessages(navigationLabels);
	const host = useRef<HTMLDivElement>(null);
	const list = useList(host);
	const stable = usePageSlot(stableReading)[0];
	useLayoutEffect(() => {
		const scroll = list?.parentElement;
		if (!stable || !list || !scroll) return;
		const stopHistory = guardHistory(scroll, list);
		const stopTyping = guardTyping(scroll);
		return () => {
			stopHistory();
			stopTyping?.();
		};
	}, [stable, list]);
	const navigate = hasIndex(settings);
	const index = useQuestions(source, navigate);
	const { questions, lookup } = index;
	const [jump, request] = useState<Pick<Question, "id">>();
	const [selection, select] = useState<Question["id"] | null>();
	const addressed = source.revealEntry;
	const manual = useRef(true);
	const { marks, buttons } = useBookmarks(source, hasBookmarks(settings) ? lookup : undefined, (id) => {
		manual.current = false;
		select(undefined);
		request({ id });
	});
	// A new native deep link supersedes a previous jump, including links to tools and replies.
	useLayoutEffect(() => {
		manual.current = true;
		request(undefined);
		select(navigate && addressed !== undefined ? undefined : null);
	}, [addressed, navigate]);
	// An old bookmark may precede the loaded questions. Do not select the newest
	// question in its place; resolve the active question as more pages arrive.
	const target = selection === undefined ? (jump?.id ?? addressed) : undefined;
	const id = target === undefined ? (selection ?? undefined) : locate(questions, target);
	const current = target !== undefined && id === undefined ? -1 : position(questions, id);
	const track = useCallback(
		(id: Question["id"]) => {
			if (!manual.current) return;
			select(id === questions.at(-1)?.id ? null : id);
			request(undefined);
		},
		[questions],
	);
	useEffect(() => {
		const scroll = navigate ? list?.parentElement?.parentElement : null;
		if (!scroll) return;
		function read() {
			manual.current = true;
		}
		const events = ["wheel", "touchstart", "pointerdown", "keydown"];
		for (const name of events) scroll.addEventListener(name, read, { passive: true });
		return () => {
			for (const name of events) scroll.removeEventListener(name, read);
		};
	}, [list, navigate]);
	useResume(list, source, settings.resume === true, jump?.id);
	useJump(list, jump);
	usePosition(list, questions, track);
	useTapTime(settings.times === "hover" ? list : null);
	function go(i: number) {
		const q = questions[i];
		if (!q) return;
		manual.current = false;
		select(i === questions.length - 1 ? null : q.id);
		request({ id: q.id });
	}
	return (
		<div
			className={styles.reader}
			data-tuning-reader=""
			data-times={settings.times}
			data-zen={settings.zen || undefined}
		>
			{list && (navigate || settings.breadcrumbs) && (
				<Crumbs
					session={source.session}
					breadcrumbs={settings.breadcrumbs}
					navigation={navigate ? { current, index, go, marks } : undefined}
				/>
			)}
			<div className={styles.native} ref={host}>
				<Native {...source} revealEntry={jump?.id ?? addressed} />
			</div>
			{list && buttons && <MarkButtons list={list} {...buttons} />}
			{list && settings.zen && <Details list={list} />}
			{!list && jump && (
				<button type="button" className={styles.back} onClick={() => request(undefined)}>
					{t("back")}
				</button>
			)}
		</div>
	);
}
