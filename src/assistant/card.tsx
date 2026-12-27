import { useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { useId, useLayoutEffect, useState } from "react";
import { same } from "../sync/profile.ts";
import styles from "./card.module.css";
import { ChangeLine } from "./change.tsx";
import { words } from "./messages.ts";
import { preview } from "./overlay.ts";
import { type Access, plan, type Settings, selectChanges } from "./plan.ts";
import type { Proposal } from "./proposal.ts";
import type { useSettings } from "./state.ts";

type Result =
	| "rejected"
	| "undone"
	| "cantUndo"
	| "conflict"
	| "unsaved"
	| "saveFailed"
	| "saving"
	| { before: Settings; after: Settings; persisted: boolean };
export function Card({
	proposal,
	access,
	saved,
	commit,
	synced,
	busy,
}: ReturnType<typeof useSettings> & { proposal: Proposal; access: Access }) {
	const { t } = useMessages(words);
	const id = useId();
	const [trial, setTrial] = usePageSlot(preview);
	const [excluded, exclude] = useState<ReadonlySet<string>>(new Set());
	const [result, finish] = useState<Result>();
	const { rows, blocked } = plan(proposal, saved, access);
	const { next, count } = selectChanges(saved, rows, excluded);
	const active = trial?.owner === id;
	const locked = !!trial && !active;
	const stop = () => setTrial((old) => (old?.owner === id ? null : old));
	// The overlay belongs to this mounted review only, including after navigation and permissions changes.
	useLayoutEffect(() => () => setTrial((old) => (old?.owner === id ? null : old)), [setTrial, id]);
	useLayoutEffect(() => {
		if (active && (!same(trial.before, saved) || !same(trial.after, next))) setTrial(null);
	}, [active, trial, saved, next, setTrial]);
	function toggle(key: string) {
		const changed = new Set(excluded);
		if (!changed.delete(key)) changed.add(key);
		exclude(changed);
		if (active) {
			const selection = selectChanges(saved, rows, changed);
			setTrial(selection.count ? { owner: id, before: saved, after: selection.next } : null);
		}
	}
	async function apply() {
		if (busy || locked || !count) return;
		stop();
		if (synced) finish("saving");
		const status = await commit(saved, next);
		if (status === "failed") return finish("saveFailed");
		finish(status === "conflict" ? "conflict" : { before: saved, after: next, persisted: status === "saved" });
	}
	async function undo() {
		if (busy || locked || typeof result !== "object") return;
		if (synced) finish("saving");
		const status = await commit(result.after, result.before);
		if (status === "failed") return finish("saveFailed");
		finish(status === "conflict" ? "cantUndo" : status === "saved" ? "undone" : "unsaved");
	}
	return (
		<section className={styles.card} data-tuning-review="" aria-label={t("heading")}>
			<strong>{t("heading")}</strong>
			{result ? (
				<div className={styles.actions} aria-live="polite">
					{typeof result === "string" ? (
						t(result)
					) : (
						<>
							{t(result.persisted ? (synced ? "synced" : "applied") : "unsaved")}
							<button type="button" data-tuning-undo="" disabled={locked || busy} onClick={undo}>
								{t("undo")}
							</button>
						</>
					)}
				</div>
			) : (
				<>
					{rows.length > 0 ? (
						<p aria-live="polite" className={active || locked ? styles.notice : undefined}>
							{t(active ? "temporary" : locked ? "locked" : proposal.reset ? "restoreNotice" : "privacy")}
						</p>
					) : null}
					{synced && rows.length > 0 ? (
						<p className={styles.notice} data-tuning-sync-notice="">
							{t("syncNotice")}
						</p>
					) : null}
					{rows.map((row) => (
						<ChangeLine
							row={row}
							key={row.id}
							pins={access.pins}
							checked={!excluded.has(row.id)}
							toggle={() => toggle(row.id)}
						/>
					))}
					{blocked ? <p>{t("blocked")}</p> : !rows.length ? <p>{t("unchanged")}</p> : null}
					{!next.showColors && rows.some((r) => r.key === "folder") ? <p>{t("hiddenStyles")}</p> : null}
					<div className={styles.actions}>
						<button
							type="button"
							data-tuning-reject=""
							onClick={() => {
								stop();
								finish("rejected");
							}}
						>
							{t("reject")}
						</button>
						{rows.length ? (
							<>
								<button
									type="button"
									aria-pressed={active}
									data-tuning-try=""
									disabled={busy || locked || !count}
									onClick={() => (active ? stop() : setTrial({ owner: id, before: saved, after: next }))}
								>
									{t(active ? "stop" : "preview")}
								</button>
								<button
									type="button"
									className={styles.apply}
									data-tuning-apply=""
									disabled={busy || locked || !count}
									onClick={apply}
								>
									{t("apply", count)}
								</button>
							</>
						) : null}
					</div>
				</>
			)}
		</section>
	);
}
