import { useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { messages } from "../messages.ts";
import { type Fold, openFolds, updateFolds } from "./folds.ts";
import styles from "./groups.module.css";

type Block = { id: Fold; title: string; hint: string; body: ReactNode };
// Keep drafts mounted while a block is folded, including the reading and layout previews.
export function Groups({ items, reveal }: { items: (Block | false | null)[]; reveal?: Fold }) {
	const { t } = useMessages(messages);
	const [open, set] = usePageSlot(openFolds);
	const prefix = useId();
	const blocks = items.filter((b): b is Block => !!b);
	if (reveal) blocks.sort((a, b) => Number(b.id === reveal) - Number(a.id === reveal));
	const all = blocks.every((b) => open.includes(b.id));
	const shown = useRef<Fold | undefined>(undefined);
	useLayoutEffect(() => {
		if (reveal && shown.current !== reveal) {
			shown.current = reveal;
			set((old) => updateFolds(old, [reveal], true));
		}
	}, [reveal, set]);
	if (blocks.length === 1) return <>{blocks[0].body}</>;
	return (
		<div className={styles.groups} data-settings-groups="">
			<button
				type="button"
				className={styles.bulk}
				data-settings-bulk={all ? "close" : "open"}
				onClick={() =>
					set((old) =>
						updateFolds(
							old,
							blocks.map((b) => b.id),
							!all,
						),
					)
				}
			>
				{t(all ? "foldSettings" : "expandSettings")}
			</button>
			{blocks.map(({ id, title, hint, body }) => {
				const expanded = open.includes(id);
				const contentId = `${prefix}-${id}`;
				return (
					<section key={id} className={styles.block} data-settings-group={id}>
						<h3>
							<button
								type="button"
								className={styles.toggle}
								data-settings-toggle={id}
								aria-expanded={expanded}
								aria-controls={contentId}
								onClick={() => set((old) => updateFolds(old, [id], !old.includes(id)))}
							>
								<span>
									{title}
									<small>{hint}</small>
								</span>
								<span aria-hidden="true">{expanded ? "−" : "+"}</span>
							</button>
						</h3>
						<div className={styles.content} id={contentId} hidden={!expanded}>
							{body}
						</div>
					</section>
				);
			})}
		</div>
	);
}
