import { PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	Apps,
	AppsIcon,
	ArrowDownwardIcon,
	ArrowUpwardIcon,
	CloseIcon,
	homePath,
	RowList,
	SettingsIcon,
	SwitchRow,
	useKindIcon,
	useLinkHref,
	useLinks,
	useMe,
	useMessages,
	useMessageText,
	useNames,
	useNarrowViewport,
	usePageSlot,
	usePageView,
	useRegistry,
	useTargetNames,
	useThings,
} from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute, PluginsApp } from "@earendil-works/pi-roam/v1/web/chrome";
import { ThingPages, useModalRouteHref } from "@earendil-works/pi-roam/v1/web/kit";
import { SessionParts } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ComponentType, useState } from "react";
import styles from "./dock.module.css";
import { messages } from "./messages.ts";
import panel from "./panel.module.css";
import type { Place } from "./panel.tsx";
import { section } from "./plugin.ts";
import { limit, type Pin, shortcuts, useDockToggle } from "./settings.ts";

// Only these apps also expose a session pane without parameters. The pane must still be registered.
const panes = new Map([
	["edikabe.tasks.app", "edikabe.tasks.pane"],
	["edikabe.agents-activity.app", "edikabe.agents-activity.pane"],
]);
const suggested = [...panes.keys(), PluginsApp];
const keyOf = (pin: Pin) => `${pin.type}:${pin.id}`;
type Entry = { pin: Pin; title: string; Icon: ComponentType; href: string };

// Stored values are IDs, never URLs, titles, permissions or plugin components. Resolve them live.
function useDock() {
	const me = useMe();
	const apps = useRegistry(Apps);
	const pages = useRegistry(ThingPages);
	const parts = useRegistry(SessionParts);
	const page = usePageView();
	const text = useMessageText();
	const href = useLinkHref();
	const links = useLinks();
	const names = useNames();
	const icon = useKindIcon();
	const [saved, save] = usePageSlot(shortcuts);
	const inSession =
		page.kind === "app" &&
		page.app.id === CodingApp &&
		page.path.at(-1)?.kind === SessionWorkspace.name &&
		page.focus?.kind === "workspace"
			? page.focus
			: undefined;
	const available: Entry[] = [];
	for (const { value: app } of apps?.byId.values() ?? []) {
		if (app.id === PluginsApp ? me?.kind !== "person" || !me.owner : !app.listed) continue;
		const part = panes.get(app.id);
		const side = inSession && part && parts?.some((p) => p.slot === "side" && p.part === part);
		available.push({
			pin: { type: "app", id: app.id },
			title: text(app.title),
			Icon: app.icon,
			href: side
				? links.href(inSession, { kind: "app", app: CodingApp, piece: ["~side", part] })
				: href(homePath([], app.id)),
		});
	}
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

export function DockSection() {
	const [on] = useDockToggle();
	const narrow = useNarrowViewport();
	return on && !narrow ? <Dock /> : null;
}
function Dock() {
	const { t } = useMessages(messages);
	const { entries } = useDock();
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
	const [on, set] = useDockToggle();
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
