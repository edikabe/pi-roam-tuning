import { RowList, SwitchRow, TerminalIcon, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { useEffect } from "react";
import { messages } from "./messages.ts";
import styles from "./terminal.module.css";
import { autoTerminal, hideSingle, terminalLayout, terminalTabs, watchTerminals } from "./terminal.ts";
export function TerminalWatcher() {
	const [enabled] = usePageSlot(autoTerminal);
	useEffect(() => (enabled ? watchTerminals(document) : undefined), [enabled]);
	const mode = terminalLayout(usePageSlot(terminalTabs)[0], usePageSlot(hideSingle)[0]);
	return mode === "native" ? null : <span hidden className={styles.marker} data-tuning-terminal-layout={mode} />;
}
export function TerminalSetting() {
	const { t } = useMessages(messages);
	const [tabs, setTabs] = usePageSlot(terminalTabs);
	const [hide, setHide] = usePageSlot(hideSingle);
	const [enabled, set] = usePageSlot(autoTerminal);
	return (
		<section>
			<h3>{t("terminalSection")}</h3>
			<RowList>
				<SwitchRow
					Icon={TerminalIcon}
					data={{ "data-tuning-auto-terminal": "" }}
					checked={enabled}
					onChange={set}
					label={t("autoTerminal")}
					description={t("terminalHint")}
				/>
				<SwitchRow
					Icon={TerminalIcon}
					data={{ "data-tuning-terminal-tabs": "" }}
					checked={tabs}
					onChange={setTabs}
					label={t("terminalTabs")}
					description={t("tabsHint")}
				/>
				{tabs ? (
					<SwitchRow
						Icon={TerminalIcon}
						data={{ "data-tuning-hide-single": "" }}
						checked={hide}
						onChange={setHide}
						label={t("hideSingle")}
						description={t("singleHint")}
					/>
				) : null}
			</RowList>
		</section>
	);
}
