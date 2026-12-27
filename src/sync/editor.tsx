import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { useState } from "react";
import { messages } from "../messages.ts";
import panel from "../panel.module.css";
import { useAccount } from "./connection.ts";
import styles from "./editor.module.css";
import { useLocalHandles, useLocalSettings } from "./local.ts";
import { syncMessages } from "./messages.ts";
import { initial, type Settings, same } from "./profile.ts";

export function SyncStatus() {
	const { t } = useMessages(syncMessages);
	const { status, saving, profile, failed } = useAccount();
	const key = status !== "ready" ? status : saving ? "saving" : failed ? "failed" : profile ? "on" : "off";
	return (
		<p className={panel.hint} aria-live="polite" data-tuning-status={key}>
			{t(key)}
		</p>
	);
}
export function SyncEditor() {
	const { t } = useMessages(syncMessages);
	const { t: main } = useMessages(messages);
	const local = useLocalSettings();
	const handles = useLocalHandles();
	const { store, status, profile, saving } = useAccount();
	const [asked, ask] = useState<{ before: Settings | null; after: Settings | null }>();
	if (status !== "ready") return null;
	const empty = !profile && same(local, initial);
	const disabled = saving || empty || (!profile && !Object.values(handles).every((handle) => handle.ready()));
	const confirming = asked && same(asked.before, profile) && same(asked.after, profile ? null : local);
	return (
		<section className={styles.sync}>
			<h3>{t("title")}</h3>
			{!profile ? <p>{t(empty ? "empty" : "choose")}</p> : null}
			<p>{t("details")}</p>
			<p className={panel.hint}>{t("privacy")}</p>
			{confirming ? (
				<>
					<p>{t(profile ? "confirmStop" : "confirmStart")}</p>
					<div>
						<button type="button" data-sync-cancel="" onClick={() => ask(undefined)}>
							{main("cancel")}
						</button>
						<button
							className={profile ? undefined : styles.primary}
							type="button"
							data-sync-confirm=""
							disabled={disabled}
							onClick={() => {
								ask(undefined);
								void store.replace(asked.before, asked.after);
							}}
						>
							{t(profile ? "remove" : "save")}
						</button>
					</div>
				</>
			) : (
				<div>
					<button
						type="button"
						data-sync-action={profile ? "stop" : "start"}
						className={profile ? undefined : styles.primary}
						disabled={disabled}
						onClick={() => ask({ before: profile, after: profile ? null : local })}
					>
						{t(profile ? "stop" : "start")}
					</button>
				</div>
			)}
		</section>
	);
}
