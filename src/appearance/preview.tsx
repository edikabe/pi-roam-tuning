import { FolderOpenIcon, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import styles from "./editor.module.css";
import { appearance } from "./options.ts";

// A fictional scene, not a second rail or a copy of the user's messages.
export function Preview({ only }: { only?: "sidebar" | "conversations" }) {
	const { t } = useMessages(messages);
	const [look] = usePageSlot(appearance);
	return (
		<figure className={styles.preview} data-tuning-preview={only ?? "all"} aria-label={t("preview")}>
			{only !== "conversations" ? (
				<div className={styles.rail}>
					<small>
						<FolderOpenIcon />
						{t("sampleProject")}
					</small>
					<strong data-marked={look.highlight || undefined}>{t("sampleChat")}</strong>
					<span>{t("sampleOther")}</span>
				</div>
			) : null}
			{only !== "sidebar" ? (
				<div className={styles.conversation}>
					<span data-tinted={look.distinguish || undefined}>{t("sampleQuestion")}</span>
					<span>{t("sampleAnswer")}</span>
				</div>
			) : null}
		</figure>
	);
}
