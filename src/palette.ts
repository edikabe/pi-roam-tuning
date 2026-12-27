import {
	AppsIcon,
	ArchiveIcon,
	AutoAwesomeIcon,
	BoltIcon,
	BuildIcon,
	CalendarMonthIcon,
	CallSplitIcon,
	CloudIcon,
	CodeIcon,
	ComputerIcon,
	DataObjectIcon,
	DrawIcon,
	ForumIcon,
	GroupIcon,
	HomeIcon,
	ImageIcon,
	KeyboardIcon,
	KeyIcon,
	LanIcon,
	LayersIcon,
	LockIcon,
	MemoryIcon,
	MenuBookIcon,
	MonitoringIcon,
	NeurologyIcon,
	PlugConnectIcon,
	PublicIcon,
	SettingsIcon,
	ShapesIcon,
	SmartToyIcon,
	TaskAltIcon,
	TerminalIcon,
} from "@earendil-works/pi-roam/v1/web";
import type { CSSProperties } from "react";
import { entries, swatches } from "./palette-data.ts";
import { tuning } from "./plugin.ts";

export { categories, colors, matchingSymbols, symbols } from "./palette-data.ts";

const tints = new Map<string, string>(swatches.map(([id, , , light, dark]) => [id, `light-dark(${light}, ${dark})`]));
export function tint(color: string): CSSProperties & { "--tuning-tint": string | undefined } {
	return { "--tuning-tint": tints.get(color) };
}

export const lineIcons = new Map<string, typeof AppsIcon>([
	["line-code", CodeIcon],
	["line-terminal", TerminalIcon],
	["line-data-object", DataObjectIcon],
	["line-call-split", CallSplitIcon],
	["line-smart-toy", SmartToyIcon],
	["line-neurology", NeurologyIcon],
	["line-memory", MemoryIcon],
	["line-computer", ComputerIcon],
	["line-keyboard", KeyboardIcon],
	["line-lan", LanIcon],
	["line-cloud", CloudIcon],
	["line-public", PublicIcon],
	["line-plug-connect", PlugConnectIcon],
	["line-settings", SettingsIcon],
	["line-build", BuildIcon],
	["line-lock", LockIcon],
	["line-key", KeyIcon],
	["line-layers", LayersIcon],
	["line-shapes", ShapesIcon],
	["line-apps", AppsIcon],
	["line-auto-awesome", AutoAwesomeIcon],
	["line-bolt", BoltIcon],
	["line-monitoring", MonitoringIcon],
	["line-task-alt", TaskAltIcon],
	["line-home", HomeIcon],
	["line-group", GroupIcon],
	["line-forum", ForumIcon],
	["line-menu-book", MenuBookIcon],
	["line-calendar-month", CalendarMonthIcon],
	["line-draw", DrawIcon],
	["line-image", ImageIcon],
	["line-archive", ArchiveIcon],
]);
// Build both message catalogs and both search spellings from the same rows.
function labels(column: 1 | 2) {
	return Object.fromEntries([...swatches, ...entries].map((row) => [row[0], row[column]]));
}
export const paletteMessages = tuning.messages({ en: labels(1), fr: labels(2) }, "palette");
