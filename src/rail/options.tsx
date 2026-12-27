import { ChevronRightIcon, ForumIcon, RowList, SwitchRow, useMessages } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { useRailToggle } from "../settings.ts";

export function RailOptions() {
	const { t } = useMessages(messages);
	const [arrows, setArrows] = useRailToggle("showChevrons");
	const [align, setAlign] = useRailToggle("alignSessions");
	return (
		<RowList>
			<SwitchRow
				Icon={ChevronRightIcon}
				data={{ "data-tuning-chevrons": "" }}
				label={t("showChevrons")}
				description={t("chevronHint")}
				checked={arrows}
				onChange={setArrows}
			/>
			<SwitchRow
				Icon={ForumIcon}
				data={{ "data-tuning-align": "" }}
				label={t("alignSessions")}
				description={t("alignHint")}
				checked={align}
				onChange={setAlign}
			/>
		</RowList>
	);
}
