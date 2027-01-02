import { LinkIcon, RowList, SwitchRow, useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { linkMenu, preferHandlers, showActions } from "./settings.ts";
export function LinkSettings() {
	const { t } = useMessages(messages);
	const [enabled, set] = usePageSlot(linkMenu);
	const [prefer, change] = usePageSlot(preferHandlers);
	const [show, display] = usePageSlot(showActions);
	return (
		<section>
			<h3>{t("linkSection")}</h3>
			<RowList>
				<SwitchRow
					Icon={LinkIcon}
					data={{ "data-tuning-link-menu": "" }}
					checked={enabled}
					onChange={set}
					label={t("linkMenu")}
					description={t("linkHint")}
				/>
				<SwitchRow
					Icon={LinkIcon}
					data={{ "data-tuning-prefer-handlers": "" }}
					checked={prefer}
					onChange={change}
					label={t("preferHandlers")}
					description={t("preferHint")}
				/>
				{enabled && (
					<SwitchRow
						Icon={LinkIcon}
						data={{ "data-tuning-show-actions": "" }}
						checked={show}
						onChange={display}
						label={t("showActions")}
						description={t("actionsHint")}
					/>
				)}
			</RowList>
		</section>
	);
}
