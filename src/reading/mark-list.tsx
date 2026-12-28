import { CloseIcon, ExpandMoreIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useMemo, useState } from "react";
import styles from "./mark-list.module.css";
import { findMarks, type MarkItem } from "./mark-titles.ts";
import { navigationLabels } from "./messages.ts";

export type Marks = {
	load: (signal: AbortSignal) => Promise<readonly MarkItem[] | undefined>;
	jump: (id: number) => void;
	remove?: (id: number) => void;
};
// Mounted by the popover, not the transcript. Discard retired results before
// rendering if a synced edit, account or access change swaps the source.
export function useMarkList(marks: Marks | undefined, query: string, locale: string | undefined) {
	const load = marks?.load;
	const [result, set] = useState<{ owner: Marks["load"]; attempt: number; items: readonly MarkItem[] | undefined }>();
	const [attempt, retry] = useState(0);
	const [folded, fold] = useState(false);
	useEffect(() => {
		if (!load) {
			set(undefined);
			return;
		}
		const controller = new AbortController();
		const { signal } = controller;
		void load(signal).then((items) => {
			if (!signal.aborted) set({ owner: load, items, attempt });
		});
		return () => controller.abort();
	}, [load, attempt]);
	const current = result && result.owner === load && result.attempt === attempt ? result : undefined;
	const items = useMemo(() => findMarks(current?.items ?? [], query, locale), [current, query, locale]);
	return {
		items,
		loading: !!load && !current,
		failed: !!current && !current.items,
		retry: () => {
			retry(attempt + 1);
		},
		folded: folded && !query.trim(),
		toggle: () => fold(!folded),
	};
}

export function MarkList({
	state,
	marks,
	choose,
	searching,
}: {
	state: ReturnType<typeof useMarkList>;
	marks: Marks;
	choose: (id: number) => void;
	searching: boolean;
}) {
	const { t } = useMessages(navigationLabels);
	if (state.loading) return <output>{t("loading")}</output>;
	if (state.failed)
		return (
			<button type="button" onClick={state.retry}>
				{t("retryMarks")}
			</button>
		);
	if (!state.items.length) return null;
	return (
		<div className={styles.group} data-tuning-bookmarks="">
			{searching ? (
				<strong>{t("bookmarks")}</strong>
			) : (
				<button className={styles.fold} type="button" aria-expanded={!state.folded} onClick={state.toggle}>
					<ExpandMoreIcon />
					{t("bookmarks")}
				</button>
			)}
			{!state.folded && (
				<div className={styles.list}>
					{state.items.map(({ id, kind, title }) => (
						<div className={styles.line} key={id}>
							<button
								className={styles.jump}
								type="button"
								disabled={title === undefined}
								title={title}
								data-tuning-bookmark={kind}
								onClick={() => choose(id)}
							>
								<b data-kind={kind}>{t(kind)}</b>
								<span>{title === undefined ? t("unavailable") : title || t("untitled")}</span>
							</button>
							{title === undefined && marks.remove && (
								<button
									type="button"
									aria-label={t("removeMark")}
									title={t("removeMark")}
									onClick={() => marks.remove?.(id)}
								>
									<CloseIcon />
								</button>
							)}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
