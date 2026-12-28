import { CloseIcon, ExpandMoreIcon, Popover, useMessages, usePopup } from "@earendil-works/pi-roam/v1/web";
import { useEffect, useMemo, useRef, useState } from "react";
import { navigationLabels } from "./messages.ts";
import { type IndexItem, matches } from "./navigation.ts";
import styles from "./reader.module.css";

export type Target = {
	index: { questions: readonly IndexItem[]; more: boolean; failed: boolean; loading: boolean; load: () => void };
	current: number;
	go: (index: number) => void;
};

// Pi owns placement, outside press, Escape, keyboard focus and page traversal.
export function IndexTitle({ label, target }: { label: string; target: Target }) {
	const { t } = useMessages(navigationLabels);
	const popup = usePopup();
	const close = () => popup.onOpenChange(false);
	return (
		<Popover.Root popup={popup}>
			<Popover.Trigger
				type="button"
				data-tuning-index-toggle=""
				title={t("list")}
				aria-label={`${label} · ${t("list")}`}
			>
				<span>{label}</span>
				<ExpandMoreIcon />
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner align="start" sideOffset={4}>
					<Outline
						{...target}
						close={close}
						go={(i) => {
							target.go(i);
							close();
						}}
					/>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
function Outline({ current, index, go, close }: Target & { close: () => void }) {
	const { t, locale } = useMessages(navigationLabels);
	const [query, search] = useState("");
	const entries = useMemo(() => matches(index.questions, query, locale), [index.questions, query, locale]);
	const results = useRef<HTMLDivElement>(null);
	const input = useRef<HTMLInputElement>(null);
	const active = index.questions[current]?.id;

	useEffect(() => {
		const box = results.current;
		if (!box || active === undefined || query) return;
		const selected = box.querySelector<HTMLElement>("[aria-current=true]");
		if (!selected) return;
		const gap = selected.getBoundingClientRect().top - box.getBoundingClientRect().top;
		if (gap < 0 || gap + selected.offsetHeight > box.clientHeight)
			box.scrollTop += gap - (box.clientHeight - selected.offsetHeight) / 2;
	}, [active, query]);
	return (
		<Popover.Popup
			className={styles.outline}
			aria-label={t("list")}
			data-tuning-index=""
			initialFocus={(type) => (type === "touch" ? false : input.current)}
		>
			<div className={styles.search}>
				<input
					type="search"
					value={query}
					aria-label={t("search")}
					placeholder={t("search")}
					ref={input}
					onChange={(event) => search(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && entries.length && !event.nativeEvent.isComposing) go(entries[0].index);
					}}
				/>
				<button type="button" aria-label={t("close")} title={t("close")} onClick={close}>
					<CloseIcon />
				</button>
			</div>
			{(index.more || index.failed || index.loading) && (
				<button
					type="button"
					className={styles.more}
					data-tuning-earlier=""
					title={t("partial")}
					disabled={index.loading}
					onClick={index.load}
				>
					{t(index.loading ? "loading" : index.failed ? "retry" : "earlier")}
				</button>
			)}
			<div className={styles.entries} ref={results}>
				{entries.map(({ question, index: i }) => (
					<button
						type="button"
						key={question.id}
						data-tuning-question={question.id}
						aria-current={current === i}
						title={question.title || t("untitled")}
						onClick={() => go(i)}
					>
						<b>{(i + 1).toLocaleString(locale)}</b>
						<span>{question.title || t("untitled")}</span>
					</button>
				))}
				{!entries.length && !index.loading && <output>{t(index.questions.length ? "none" : "empty")}</output>}
			</div>
		</Popover.Popup>
	);
}
