import { useMessages } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useRef, useState } from "react";
import type { Capabilities } from "../assistant/policy.ts";
import { messages } from "../messages.ts";
import type { Tab } from "../navigation.ts";
import { CategoryBack } from "./back.tsx";
import styles from "./browser.module.css";
import { type Entry, type Goal, groups } from "./catalog.ts";
import { useEntries } from "./entries.ts";
import { QuickSearch } from "./quick.tsx";
import { useResults } from "./use-results.ts";

type Props = Capabilities & { available: Tab[]; active: Tab | undefined; change: (tab: Tab) => void; back: () => void };
export function SettingsBrowser(props: Props) {
	const { t, locale } = useMessages(messages);
	const entries = useEntries(props, props.available);
	const [goal, setGoal] = useState(false),
		[query, search] = useState(""),
		[category, pick] = useState<Goal | Tab>(),
		[selected, select] = useState<Entry>();
	const ref = useRef<HTMLDivElement>(null);
	const title = (key: Goal | Tab) => t(key === "dock" ? "shortcuts" : key);
	const results = groups(entries, goal, query, title);

	const cards = !query.trim() && !results.some((x) => x.key === category);
	const active = props.active;
	const visible = results.filter((group) => query.trim() || category === group.key);
	const keyboard = useResults(
		active ? [] : visible.flatMap((group) => group.items),
		choose,
		query || category
			? () => {
					search("");
					pick(undefined);
				}
			: undefined,
	);
	useEffect(() => {
		if (!selected) {
			ref.current?.scrollIntoView({ block: "start" });
			return;
		}
		if (active !== selected.tab) return;
		const host = ref.current?.closest("[data-tuning-panel]");
		if (!host) return;
		const target =
			host.querySelector<HTMLElement>(selected.target) ??
			(selected.fallback ? host.querySelector<HTMLElement>(selected.fallback) : null) ??
			host.querySelector<HTMLElement>("[data-tuning-section]");
		if (!target) return;
		// Open just the containing group before measuring and focusing the matching control.
		const toggle = target
			.closest("[data-settings-group]")
			?.querySelector<HTMLButtonElement>("[data-settings-toggle][aria-expanded=false]");
		toggle?.click();
		const temporary = !target.hasAttribute("tabindex") && target.tabIndex < 0;
		if (temporary) target.tabIndex = -1;
		const frame = requestAnimationFrame(() => {
			target.focus({ preventScroll: true });
			target.scrollIntoView({ block: "center" });
			target.setAttribute("data-tuning-found", "");
		});
		const timer = setTimeout(() => target.removeAttribute("data-tuning-found"), 2500);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			target.removeAttribute("data-tuning-found");
			if (temporary) target.removeAttribute("tabindex");
		};
	}, [selected, active]);
	function back(restore: boolean) {
		if (!restore) {
			search("");
			pick(undefined);
		}
		select(undefined);
		props.back();
	}
	function choose(item: Entry) {
		select(item);
		props.change(item.tab);
	}
	if (active)
		return (
			<div ref={ref} className={styles.heading} data-tuning-heading="">
				<CategoryBack place="header" onClick={() => back(false)} />
				<h2>{title(active)}</h2>
				{selected && (
					<button className={styles.results} type="button" data-finder-results="" onClick={() => back(true)}>
						{t("findBack")}
					</button>
				)}
				<QuickSearch
					active={active}
					entries={entries}
					choose={(item, term) => {
						setGoal(false);
						pick(undefined);
						search(term);
						choose(item);
					}}
				/>
			</div>
		);
	return (
		<div className={styles.finder} ref={ref} data-tuning-finder="">
			<div className={styles.row}>
				<input
					type="search"
					value={query}
					aria-label={t("findSetting")}
					placeholder={t("findSetting")}
					onChange={(e) => {
						keyboard.reset();
						search(e.target.value);
						pick(undefined);
					}}
					{...keyboard.input}
				/>
			</div>
			<div className={styles.modes}>
				{(["bySection", "byGoal"] as const).map((key, i) => (
					<button
						type="button"
						key={key}
						data-finder-mode={key}
						aria-pressed={goal === !!i}
						onClick={() => {
							setGoal(!!i);
							pick(undefined);
						}}
					>
						{t(key)}
					</button>
				))}
			</div>
			{cards ? (
				<div className={styles.cards}>
					{results.map(({ key, items }) => (
						<button
							type="button"
							key={key}
							data-finder-card={key}
							onClick={() => (goal ? pick(key) : props.change(items[0].tab))}
						>
							<strong>
								{title(key)}
								<span>{items.length.toLocaleString(locale)} ›</span>
							</strong>
							<small>
								{items
									.slice(0, 3)
									.map((e) => e.label)
									.join(" · ")}
								{items.length > 3 ? "…" : ""}
							</small>
						</button>
					))}
				</div>
			) : (
				<>
					<CategoryBack
						place="results"
						onClick={() => {
							pick(undefined);
							search("");
						}}
					/>
					{!results.length && <output>{t("noResults")}</output>}
					{!!visible.length && (
						<div className={styles.matches} role="listbox" id={keyboard.id} aria-label={t("findSetting")}>
							{visible.map(({ key, items }) => (
								<fieldset key={key} className={styles.list} aria-label={title(key)}>
									<h3>{title(key)}</h3>
									{items.map((item) => (
										<button
											type="button"
											key={item.target}
											{...keyboard.option(item)}
											data-finder-entry={item.target}
											onClick={() => choose(item)}
										>
											{item.label}
											{(goal || item.requires) && (
												<small>
													{[goal ? title(item.tab) : "", item.requires].filter(Boolean).join(" › ")}
												</small>
											)}
										</button>
									))}
								</fieldset>
							))}
						</div>
					)}
				</>
			)}
		</div>
	);
}
