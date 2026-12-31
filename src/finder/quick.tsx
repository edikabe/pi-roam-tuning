import { SearchIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import { useState } from "react";
import { messages } from "../messages.ts";
import type { Tab } from "../navigation.ts";
import styles from "./browser.module.css";
import { type Entry, quickMatches } from "./catalog.ts";
import { useResults } from "./use-results.ts";

type Props = { active: Tab; entries: Entry[]; choose: (item: Entry, query: string) => void };
export function QuickSearch({ active, entries, choose }: Props) {
	const { t } = useMessages(messages);
	const [query, search] = useState("");
	const title = (tab: Tab) => t(tab === "dock" ? "shortcuts" : tab);
	const hits = quickMatches(entries, active, query, title);
	function jump(item: Entry) {
		search("");
		choose(item, query);
	}
	const keyboard = useResults(hits, jump, query ? () => search("") : undefined);
	return (
		<>
			<label className={styles.quick}>
				<SearchIcon />
				<input
					type="search"
					data-finder-quick=""
					aria-label={t("findSetting")}
					placeholder={t("quickSearch")}
					value={query}
					{...keyboard.input}
					onChange={(e) => {
						keyboard.reset();
						search(e.currentTarget.value);
					}}
				/>
			</label>
			{query.trim() && (
				<div className={styles.hits} data-finder-hits="">
					{!hits.length && <output>{t("noResults")}</output>}
					{!!hits.length && (
						<div id={keyboard.id} role="listbox" aria-label={t("findSetting")}>
							{hits.map((item) => (
								<button
									{...keyboard.option(item)}
									type="button"
									key={item.target}
									data-finder-entry={item.target}
									onClick={() => jump(item)}
								>
									<span>{item.label}</span>
									<small>{[title(item.tab), item.requires].filter(Boolean).join(" › ")}</small>
								</button>
							))}
						</div>
					)}
				</div>
			)}
		</>
	);
}
