import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { LayersIcon, workspacePage } from "@earendil-works/pi-roam/v1/web";
import { Space, spaces } from "./contract.ts";

const words = spaces.messages({ en: { title: "Space" }, fr: { title: "Espace" } });
export default defineFacet((_host, self) => {
	self.contribute(Translations, words.translations);
	const title = words.message("title");
	workspacePage(self, Space, {
		icon: LayersIcon,
		title,
		views: [{ id: spaces.view("home"), title, component: () => null }],
	});
});
