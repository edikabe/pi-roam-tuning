import {
	FolderIcon,
	ForumIcon,
	KeyboardCommandKeyIcon,
	RestartAltIcon,
	RowList,
	SettingsIcon,
	SwitchRow,
	useMessages,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import panel from "../panel.module.css";
import { words } from "./messages.ts";
import { type Capabilities, controlName, policy } from "./policy.ts";

const controls = [
	["style", SettingsIcon],
	["projects", FolderIcon],
	["layout", ForumIcon],
	["links", KeyboardCommandKeyIcon],
	["restore", RestartAltIcon],
] as const;
export function AssistantSettings(capabilities: Capabilities) {
	const { t } = useMessages(words);
	const [allow, set] = usePageSlot(policy);
	return (
		<section className={panel.permissions}>
			<h3>{t("section")}</h3>
			<p className={panel.hint}>{t("description")}</p>
			<RowList>
				{controls.map(([key, Icon]) => {
					const label = controlName(key, capabilities);
					return label ? (
						<SwitchRow
							key={key}
							data={{ "data-tuning-allow": key }}
							Icon={Icon}
							checked={allow[key]}
							onChange={(value) => set((prev) => ({ ...prev, [key]: value }))}
							label={t(label)}
						/>
					) : null;
				})}
			</RowList>
			<p className={panel.hint}>{t("policy")}</p>
		</section>
	);
}
