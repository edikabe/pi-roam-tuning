import type { SessionId } from "@earendil-works/pi-roam/v1";
import { useLinks, useLocate, useMessages, useNames } from "@earendil-works/pi-roam/v1/web";
import { Fragment } from "react";
import { IndexTitle, type Target } from "./controls.tsx";
import styles from "./crumbs.module.css";
import { conversationPath } from "./path.ts";
import { pathLabels } from "./path-labels.ts";

export function Crumbs({
	session,
	breadcrumbs,
	navigation,
}: {
	session: SessionId;
	breadcrumbs: boolean;
	navigation: Target | undefined;
}) {
	const { t } = useMessages(pathLabels);
	const located = useLocate({ kind: "workspace", workspace: session });
	const path = conversationPath(session, located, useNames(), useLinks());
	if (!path) return null;
	const { current, parents } = path;
	if (!breadcrumbs)
		return navigation ? (
			<div className={styles.path}>
				<IndexTitle label={current.label} target={navigation} />
			</div>
		) : null;
	return (
		<nav className={styles.path} data-tuning-crumbs="" aria-label={t("path")}>
			<span className={styles.parents}>
				{parents.map(({ workspace, label, href }, index) => (
					<Fragment key={workspace}>
						{index > 0 && <span aria-hidden="true">›</span>}
						{href === undefined ? (
							<span data-tuning-crumb={workspace} title={label}>
								{label}
							</span>
						) : (
							<a data-tuning-crumb={workspace} title={label} href={href}>
								{label}
							</a>
						)}
					</Fragment>
				))}
			</span>
			<span aria-hidden="true">›</span>
			{navigation ? (
				<IndexTitle label={current.label} target={navigation} />
			) : (
				<a data-tuning-crumb={session} aria-current="page" title={current.label} href={current.href}>
					{current.label}
				</a>
			)}
		</nav>
	);
}
