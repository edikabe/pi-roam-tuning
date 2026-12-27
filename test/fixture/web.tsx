import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { PluginTexts, ShapesIcon, thingPage } from "@earendil-works/pi-roam/v1/web";
import { Sample, title, view } from "./contract.ts";
export default defineFacet((_host, self) => {
	self.contribute(Translations, title.translations);
	self.contribute(PluginTexts, [{ locale: "fr", plugins: { "edikabe.sample": { title: "Exemple" } } }]);
	thingPage(self, Sample, {
		title: title.message("title"),
		icon: ShapesIcon,
		views: [
			{
				id: view,
				title: title.message("title"),
				area: "main",
				component: () => <div data-sample="">✓</div>,
				read: [],
			},
		],
	});
});
