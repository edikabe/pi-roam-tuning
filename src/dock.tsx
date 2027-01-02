import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	AppsIcon,
	ArrowDownwardIcon,
	ArrowUpwardIcon,
	CloseIcon,
	RowList,
	SettingsIcon,
	SwitchRow,
	useKindIcon,
	useLinks,
	useMessages,
	useNames,
	useNarrowViewport,
	usePageSlot,
	useRegistry,
	useTargetNames,
	useThings,
} from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute } from "@earendil-works/pi-roam/v1/web/chrome";
import { ThingPages, useModalRouteHref } from "@earendil-works/pi-roam/v1/web/kit";
import { type ComponentType, useState } from "react";
import { suggested, useAppShortcuts } from "./apps.ts";
import { useShown } from "./assistant/overlay.ts";
import styles from "./dock.module.css";
import { messages } from "./messages.ts";
import panel from "./panel.module.css";
import type { Place } from "./places.ts";
import { section } from "./plugin.ts";
import { bannerApps, dockPlacement, pinActions, pinDock } from "./rail/pin.ts";
import { limit, type Pin, useRailToggle } from "./settings.ts";
import { useSetting } from "./sync/connection.ts";

const keyOf = (pin: Pin) => `${pin.type}:${pin.id}`;
type Entry = { pin: Pin; title: string; Icon: ComponentType; href: string };

// Stored values are IDs, never URLs, titles, permissions or plugin components. Resolve them live.
function useDock(live = false) {
	const available = useAppShortcuts();
	const pages = useRegistry(ThingPages);
	const links = useLinks();
	const names = useNames();
	const icon = useKindIcon();
	const [stored, save] = useSetting("shortcuts");
	const shown = useShown("shortcuts", stored);
	const saved = live ? shown : stored;
	const pins = saved ?? suggested.flatMap((id) => available.filter((a) => a.pin.id === id).map((a) => a.pin));
	const targets = useTargetNames({ things: pins.flatMap((p) => (p.type === "thing" ? [p.id] : [])) });
	function resolve(pin: Pin): Entry | undefined {
		if (pin.type === "app") return available.find((a) => a.pin.id === pin.id);
		const thing = targets.things.get(pin.id);
		if (!thing || !pages?.get(thing.kind)?.value.views.length) return;
		return {
			pin,
			title: names.thing(thing.kind, thing.name),
			Icon: icon(thing.kind),
			href: links.href(
				{ kind: "thing", workspace: thing.workspace, thing: thing.thing },
				{ kind: "app", app: CodingApp },
			),
		};
	}
	return { pins, save, available, entries: pins.map(resolve), loading: targets.loading };
}

export function DockSection({ header = false }: { header?: boolean }) {
	const [actions] = usePageSlot(pinActions);
	const [dock] = usePageSlot(pinDock);
	const [on] = useRailToggle("showDock", true);
	const narrow = useNarrowViewport();
	return on && !narrow && header === dockPlacement(actions, dock).header ? <Dock /> : null;
}
function Dock() {
	const { t } = useMessages(messages);
	const { entries } = useDock(true);
	const modal = useModalRouteHref();
	return (
		<nav className={styles.dock} data-tuning-dock="" aria-label={t("dock")}>
			{entries.map(
				(entry) =>
					entry && (
						<a
							key={keyOf(entry.pin)}
							data-tuning-link={entry.pin.id}
							aria-label={entry.title}
							title={entry.title}
							href={entry.href}
						>
							<entry.Icon />
							<span>{entry.pin.id === "edikabe.agents-activity.app" ? t("agents") : entry.title}</span>
						</a>
					),
			)}
			<a
				aria-label={t("manage")}
				data-tuning-manage=""
				title={t("manage")}
				href={modal(MeModalRoute, [section, "dock"])}
			>
				<SettingsIcon />
			</a>
		</nav>
	);
}

export function DockEditor({ sources }: { sources: Place[] }) {
	const { t } = useMessages(messages);
	const [on, set] = useRailToggle("showDock");
	const [banner, setBanner] = usePageSlot(bannerApps);
	return (
		<section>
			<RowList>
				<SwitchRow
					data={{ "data-tuning-show-dock": "" }}
					Icon={AppsIcon}
					label={t("dock")}
					description={t("dockHint")}
					checked={on}
					onChange={set}
				/>
				<SwitchRow
					data={{ "data-tuning-banner-apps": "" }}
					label={t("bannerApps")}
					description={t("bannerHint")}
					checked={banner}
					onChange={setBanner}
				/>
			</RowList>
			{on ? <Shortcuts sources={sources} /> : null}
		</section>
	);
}

function Shortcuts({ sources }: { sources: Place[] }) {
	const { t } = useMessages(messages);
	const { pins, save, available, entries, loading } = useDock();
	const [choice, choose] = useState("");
	const source = sources.find((p) => p.id === choice) ?? sources[0];
	function move(index: number, step: number) {
		const next = pins.slice();
		const [moved] = next.splice(index, 1);
		next.splice(index + step, 0, moved);
		save(next);
	}
	return (
		<div className={panel.editor}>
			{pins.length === 0 ? (
				<p className={panel.hint}>{t("noPins")}</p>
			) : (
				<ol className={styles.list}>
					{pins.map((pin, index) => {
						const entry = entries[index];
						const name = entry?.title ?? t(loading ? "loading" : "unavailableLink");
						return (
							<li key={keyOf(pin)} data-tuning-pin={pin.id}>
								{entry ? <entry.Icon /> : <AppsIcon />}
								<span title={name}>{name}</span>
								<button
									type="button"
									title={t("earlier")}
									aria-label={`${t("earlier")} · ${name}`}
									disabled={index === 0}
									data-tuning-up=""
									onClick={() => move(index, -1)}
								>
									<ArrowUpwardIcon />
								</button>
								<button
									type="button"
									title={t("later")}
									aria-label={`${t("later")} · ${name}`}
									disabled={index === pins.length - 1}
									data-tuning-down=""
									onClick={() => move(index, 1)}
								>
									<ArrowDownwardIcon />
								</button>
								<button
									type="button"
									title={t("remove")}
									aria-label={`${t("remove")} · ${name}`}
									data-tuning-remove=""
									onClick={() => save(pins.filter((p) => p !== pin))}
								>
									<CloseIcon />
								</button>
							</li>
						);
					})}
				</ol>
			)}
			{pins.length === limit ? (
				<p className={panel.hint}>{t("limit")}</p>
			) : (
				<div className={styles.add}>
					{source && sources.length > 1 ? (
						<select
							aria-label={t("source")}
							data-tuning-source=""
							value={source.id}
							onChange={(event) => choose(event.target.value)}
						>
							{sources.map((p) => (
								<option key={p.id} value={p.id}>
									{p.title}
								</option>
							))}
						</select>
					) : null}
					<AddShortcut source={source?.id} apps={available} pins={pins} add={(pin) => save([...pins, pin])} />
				</div>
			)}
		</div>
	);
}

function AddShortcut({
	source,
	apps,
	pins,
	add,
}: {
	source?: WorkspaceId;
	apps: Entry[];
	pins: Pin[];
	add: (pin: Pin) => void;
}) {
	const { t, locale } = useMessages(messages);
	const names = useNames();
	const pages = useRegistry(ThingPages);
	const has = (pin: Pin) => pins.some((p) => keyOf(p) === keyOf(pin));
	const options = new Map<string, Pin>();
	function option(pin: Pin, name: string) {
		if (has(pin)) return null;
		const key = keyOf(pin);
		options.set(key, pin);
		return (
			<option key={key} value={key}>
				{name}
			</option>
		);
	}
	const rows = useThings(source ?? PI_WORKSPACE, { from: "here" });
	const things =
		source && rows.kind === "ready"
			? rows.rows
					.filter((row) => row.available && !row.hidden && row.letIn && pages?.get(row.kind)?.value.views.length)
					.map((row) => ({ id: row.thing, title: names.thing(row.kind, row.name) }))
					.sort((a, b) => a.title.localeCompare(b.title, locale))
			: [];
	return (
		<select
			value=""
			aria-label={t("available")}
			data-tuning-add=""
			onChange={(event) => {
				const pin = options.get(event.target.value);
				if (pin) add(pin);
			}}
		>
			<option value="" disabled>
				{t("available")}
			</option>
			<optgroup label={t("apps")}>{apps.map((a) => option(a.pin, a.title))}</optgroup>
			{things.length ? (
				<optgroup label={t("resources")}>
					{things.map((row) => option({ type: "thing", id: row.id }, row.title))}
				</optgroup>
			) : null}
		</select>
	);
}
