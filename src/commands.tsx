import { isChordError, PI_WORKSPACE, type Writable } from "@earendil-works/pi-roam/v1";
import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import { ControlPlugins } from "@earendil-works/pi-roam/v1/control";
import { rankLabel } from "@earendil-works/pi-roam/v1/mentions";
import {
	Apps,
	type Command,
	homePath,
	navigate,
	ShapesIcon,
	useAction,
	useCommand,
	useHeld,
	useKindIcon,
	useLinks,
	useMe,
	useMessages,
	useNames,
	usePageSlot,
	usePageView,
	useRegistry,
	useRolePlaces,
	useThings,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute, PluginsApp } from "@earendil-works/pi-roam/v1/web/chrome";
import { CommandGroup, CommandItem, useCommandMenuQuery } from "@earendil-works/pi-roam/v1/web/commands";
import {
	CommandMenu,
	openModalRoute,
	pluginIcon,
	ThingPages,
	usePluginWords,
	WorkspacePages,
} from "@earendil-works/pi-roam/v1/web/kit";
import { type ComponentType, useEffect, useLayoutEffect, useMemo } from "react";
import { useAppShortcuts } from "./apps.ts";
import { useShown } from "./assistant/overlay.ts";
import { messages } from "./messages.ts";
import { section, tuning } from "./plugin.ts";
import { showCommands } from "./settings.ts";

const browse: Command = { id: tuning.id("my-plugins"), title: messages.message("myPlugins"), icon: ShapesIcon };
const label = (name: string) => messages.message("pluginLabel", name);
type Plugin = { name: string; title: string; terms: string[]; command: Command };
const empty: Plugin[] = [];

// Only the owner can hold the installed list. Keep resource names and plugin paths out of command declarations.
function usePlugins() {
	const me = useMe();
	const on = useShown("showCommands", usePageSlot(showCommands)[0]);
	const menu = useRegistry(CommandMenu);
	const enabled = on && menu && me?.kind === "person" && me.owner;
	const plugins = useHeld(ControlPlugins, enabled ? {} : undefined, ["plugins"]);
	const held = enabled && plugins.kind === "ready" ? plugins.held : undefined;
	const rows = held?.data.plugins.rows;
	const more = useAction(held);
	useEffect(() => {
		if (held?.data.plugins.moreAfter && !more.pending && !more.error) void more.run((ctx) => held.plain.more(ctx));
	}, [held, more]);
	const words = usePluginWords();
	const { locale } = useMessages(messages);
	return useMemo(() => {
		if (!rows) return empty;
		const entries: Plugin[] = [];
		for (const { origin, manifest, state } of rows) {
			if (origin === "earendil" || !manifest || (state.kind !== "loaded" && state.kind !== "changed")) continue;
			const { name } = manifest;
			const title = words(manifest).title;
			const terms = [...new Set([manifest.title, name, name.slice(name.lastIndexOf(".") + 1)])].filter(
				(term) => term !== title,
			);
			// Escape hyphens too: a.b-c and a-b.c must get distinct, stable shortcut IDs.
			const id = tuning.id(`open-${name.replaceAll("-", "-h").replaceAll(".", "-d")}`);
			const command = { id, title: label(title), searchTerms: terms.map(label), icon: pluginIcon(manifest.icon) };
			entries.push({ name, title, terms, command });
		}
		return entries.sort((a, b) => a.title.localeCompare(b.title, locale));
	}, [rows, words, locale]);
}

export function PluginCommands({ declarations }: { declarations: Writable<readonly Command[]> }) {
	const plugins = usePlugins();
	useLayoutEffect(() => {
		try {
			declarations.set(plugins.length ? [browse, ...plugins.map((p) => p.command)] : []);
		} catch (error) {
			// Hot reload can retire the old writable before React unmounts its hold. The new one owns the menu.
			if (!isChordError(error, "released") || error.reason !== "ended") throw error;
		}
	}, [declarations, plugins]);
	useCommand(browse, plugins.length ? () => ({ page: <Picker /> }) : undefined);
	return plugins.length ? <Handlers plugins={plugins} /> : null;
}

type Choice = { key: string; title: string; Icon: ComponentType; open: () => void };

// A kind/app belongs to the plugin before the LAST dot. Do not match other plugins with a common prefix.
function useDestinations(plugins: readonly Plugin[]) {
	const apps = useAppShortcuts();
	const pages = useRegistry(ThingPages);
	const containers = useRegistry(WorkspacePages);
	const coding = useRegistry(Apps)?.byId.has(CodingApp);
	const links = useLinks();
	const icon = useKindIcon();
	const names = useNames();
	const page = usePageView();
	const pi = useWorkspace(PI_WORKSPACE, ["info"]);
	const root = pi.kind === "ready" ? pi.held.data.info.workspace : PI_WORKSPACE;
	const workspace = (page.kind === "app" || page.kind === "target" ? page.target?.workspace : undefined) ?? root;
	const things = useThings(workspace);
	const places = useRolePlaces(root, { containers: true });
	const choices = new Map<string, Choice[]>();
	for (const plugin of plugins) choices.set(plugin.name, []);
	const listFor = (id: string) => choices.get(id.slice(0, id.lastIndexOf(".")));
	for (const app of apps)
		listFor(app.pin.id)?.push({ key: app.pin.id, title: app.title, Icon: app.Icon, open: app.open });
	const destination = coding ? ({ kind: "app", app: CodingApp } as const) : ({ kind: "default" } as const);
	if (things.kind === "ready")
		for (const row of things.rows) {
			if (!row.available || row.hidden || !row.letIn || !pages?.get(row.kind)?.value.views.length) continue;
			listFor(row.kind)?.push({
				key: row.thing,
				title: names.thing(row.kind, row.name),
				Icon: icon(row.kind),
				open: () => links.open({ kind: "thing", workspace: row.from ?? workspace, thing: row.thing }, destination),
			});
		}
	if (places.kind === "ready")
		for (const row of places.rows) {
			const entry = containers?.get(row.kind)?.value;
			if (!entry?.views.length) continue;
			listFor(row.kind)?.push({
				key: row.workspace,
				title: names.place(row.kind, row.name),
				Icon: entry.icon,
				open: () => links.open({ kind: "workspace", workspace: row.workspace }, destination),
			});
		}
	return choices;
}

function pick(name: string, choices: Choice[]) {
	if (name === tuning.name) return openModalRoute(MeModalRoute, [section]);
	if (!choices.length) return navigate(homePath(["plugin", name], PluginsApp));
	if (choices.length === 1) return choices[0].open();
	return { page: <Picker name={name} /> };
}

function Handlers({ plugins }: { plugins: Plugin[] }) {
	const choices = useDestinations(plugins);
	return plugins.map((plugin) => (
		<Handler key={plugin.name} plugin={plugin} choices={choices.get(plugin.name) ?? []} />
	));
}
function Handler({ plugin, choices }: { plugin: Plugin; choices: Choice[] }) {
	useCommand(plugin.command, () => pick(plugin.name, choices));
	return null;
}

// Read again inside the native page: a plugin or resource can disappear while the menu stays open.
function Picker({ name }: { name?: string }) {
	const { t, locale } = useMessages(messages);
	const query = useCommandMenuQuery();
	const plugins = usePlugins();
	const destinations = useDestinations(plugins);
	const selected = plugins.find((p) => p.name === name);
	const matches =
		name === undefined
			? plugins.map((plugin) => {
					const choices = destinations.get(plugin.name) ?? [];
					return {
						key: plugin.name,
						title: plugin.title,
						Icon: plugin.command.icon,
						hint: plugin.name === tuning.name || choices.length ? plugin.name : t("pluginDetails"),
						score: Math.max(...[plugin.title, ...plugin.terms].map((term) => rankLabel(query, term))),
						open: () => pick(plugin.name, choices),
					};
				})
			: (destinations.get(name) ?? []).map((choice) => ({
					...choice,
					hint: undefined,
					score: rankLabel(query, choice.title),
				}));
	const shown = matches
		.filter((m) => m.score > 0)
		.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, locale));
	return (
		<CommandGroup title={selected?.command.title ?? browse.title}>
			{shown.map((m) => (
				<CommandItem key={m.key} title={m.title} icon={m.Icon} hint={m.hint} onPick={m.open} />
			))}
			{!shown.length ? <CommandItem disabled title={t("noResults")} onPick={() => {}} /> : null}
		</CommandGroup>
	);
}
