import {
	ChevronRightIcon,
	ForumIcon,
	LockIcon,
	RowList,
	SwitchRow,
	useMessages,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { messages } from "../messages.ts";
import { useRailToggle } from "../settings.ts";
import { hideLocks } from "./locks.ts";
import { pinActions, pinDock } from "./pin.ts";
import { manualUnread } from "./unread.ts";

export function RailOptions() {
	const [dock, setDock] = usePageSlot(pinDock);
	const [pinned, setPinned] = usePageSlot(pinActions);
	const { t } = useMessages(messages);

	const [arrows, setArrows] = useRailToggle("showChevrons");
	const [hidden, setHidden] = usePageSlot(hideLocks);
	const [align, setAlign] = useRailToggle("alignSessions");
	return (
		<RowList>
			<SwitchRow
				data={{ "data-tuning-pin-actions": "" }}
				checked={pinned}
				label={t("pinActions")}
				description={t("pinActionsHint")}
				onChange={setPinned}
			/>
			<SwitchRow
				data={{ "data-tuning-pin-dock": "" }}
				checked={dock}
				label={t("pinDock")}
				description={t("pinDockHint")}
				onChange={setDock}
			/>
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
			<SwitchRow
				Icon={LockIcon}
				data={{ "data-tuning-locks": "" }}
				label={t("hideLocks")}
				description={t("locksHint")}
				checked={hidden}
				onChange={setHidden}
			/>
		</RowList>
	);
}
export function ManualUnreadOption() {
	const { t } = useMessages(messages);
	const [manual, setManual] = usePageSlot(manualUnread);
	return (
		<RowList>
			<SwitchRow
				Icon={ForumIcon}
				data={{ "data-tuning-manual-unread": "" }}
				label={t("manualUnread")}
				description={t("unreadHint")}
				checked={manual}
				onChange={setManual}
			/>
		</RowList>
	);
}
