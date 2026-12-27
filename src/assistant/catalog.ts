import { foldName } from "@earendil-works/pi-roam/v1";
import { themeNames } from "../appearance/theme-names.ts";
import { themes } from "../appearance/themes.ts";
import { entries, matchingSymbols, swatches } from "../palette-data.ts";
export function themeResults() {
	return themes.map((id) => ({ id, en: themeNames.en[id], fr: themeNames.fr[id] }));
}
export function iconResults(group = "all", query = "") {
	const ids = new Set(matchingSymbols(group, query));
	return entries.filter(([id]) => ids.has(id)).map(([id, en, fr]) => ({ id, en, fr }));
}
export function colorResults(query = "") {
	const search = foldName(query).trim();
	return swatches
		.filter(([id, en, fr]) => foldName(`${id} ${en} ${fr}`).includes(search))
		.map(([id, en, fr]) => ({ id, en, fr }));
}
