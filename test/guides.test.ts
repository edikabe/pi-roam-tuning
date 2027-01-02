import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createLanguage } from "@earendil-works/pi-roam/v1";
import { corners, fonts, sizes } from "../src/appearance/values.ts";
import { words } from "../src/assistant/messages.ts";
import { messages } from "../src/messages.ts";
import { tabs } from "../src/navigation.ts";
import { groupMessages } from "../src/organization/messages.ts";
import { sections } from "../src/organization/options.ts";
import { widths } from "../src/preferences.ts";
import { readingLabels } from "../src/reading/labels.ts";
import { navigationLabels } from "../src/reading/messages.ts";
import { times } from "../src/reading/options.ts";
import { syncMessages } from "../src/sync/messages.ts";

const main = "https://github.com/edikabe/pi-roam-tuning/blob/main/";
const root = new URL("../", import.meta.url);
const guides = { en: "docs/user-guide.md", fr: "docs/guide-utilisateur.md" };
const readmes = { en: "README.md", fr: "README.fr.md" };
const read = (file: string) => readFileSync(new URL(file, root), "utf8");

for (const locale of ["en", "fr"] as const) {
	test(`${locale} contents link to every section in order before the first screenshot`, () => {
		const guide = read(guides[locale]);
		const [contents, ...headings] = [...guide.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
		assert.equal(contents, locale === "fr" ? "Sommaire" : "Contents");
		const intro = guide.split("![", 1)[0];
		const links = [...intro.matchAll(/^\d+\. \[([^\]]+)\]\(#([^)]+)\)$/gm)];
		assert.ok(headings.length > 0);
		assert.deepEqual(
			links.map(([, title, anchor]) => [title, anchor]),
			headings.map((title) => [title, title.toLowerCase().replaceAll(" ", "-")]),
		);
		assert.ok(guide.includes(`](#${contents.toLowerCase()})`));
	});

	test(`${locale} companion links use localized public documentation and the internal Spaces section`, () => {
		const suffix = locale === "fr" ? "/blob/main/README.fr.md" : "";
		for (const file of [guides[locale], readmes[locale]]) {
			const text = read(file);
			for (const plugin of ["pulse", "tasks", "agents-activity"]) {
				const url = `https://github.com/edikabe/pi-roam-${plugin}${suffix}`;
				assert.ok(text.includes(`](${url})`), `${file}: ${url}`);
			}
			assert.ok(text.includes("](https://edikabe.github.io/pi-roam-plugins/)"), file);
			const reference = file === guides[locale] ? `../${readmes[locale]}` : "";
			assert.ok(text.includes(`[Spaces](${reference}#spaces)`), file);
		}
	});

	test(`${locale} walkthrough names the actual controls, including conditional options`, () => {
		const lang = createLanguage(locale, { catalogs: new Map(), own: new Map(), locales: [] }, () => {});
		const t = messages.reading(() => lang);
		const group = groupMessages.reading(() => lang);
		const reading = readingLabels.reading(() => lang);
		const nav = navigationLabels.reading(() => lang);
		const assistant = words.reading(() => lang);
		const sync = syncMessages.reading(() => lang);
		const guide = read(guides[locale]);
		for (const label of [
			t("pulseStyle"),
			t("count"),
			t("dot"),
			t("before"),
			t("after"),
			t("end"),
			...tabs.map((key) => t(key === "dock" ? "shortcuts" : key)),
			...[...corners, ...fonts, ...sizes, ...widths].map((key) => t(key)),
			t("themeAll"),
			t("accent"),
			t("auto"),
			t("corners"),
			t("reduceMotion"),
			t("docsTitle"),
			t("highlight"),
			t("distinguish"),
			t("chat"),
			t("label"),
			t("showChevrons"),
			t("alignSessions"),
			t("folders"),
			t("placeStyles"),
			t("editFolder"),
			t("editSpace"),
			t("clear"),
			t("clearSpace"),
			t("showCommands"),
			t("myPlugins"),
			t("dock"),
			t("available"),
			t("autoTerminal"),
			t("linkMenu"),
			t("linkNormal"),
			t("linkCopy"),
			t("linkBrowser"),
			t("showActions"),
			t("preferHandlers"),
			t("terminalTabs"),
			t("hideSingle"),
			t("resetLook"),
			t("reset"),
			...times.map((key) => reading(key)),
			reading("times"),
			reading("outline"),
			reading("marks"),
			reading("resume"),
			reading("breadcrumbs"),
			reading("zen"),
			reading("apply"),
			reading("cancel"),
			nav("earlier"),
			nav("details"),
			nav("unavailable"),
			...sections.map((key) => group(key)),
			group("grouped"),
			group("native"),
			group("counts"),
			group("insetFolders"),
			group("indent"),
			group("resetIndent"),
			group("bubbles"),
			group("hideEmpty"),
			group("foldResources"),
			group("remember"),
			group("compact"),
			group("apply"),
			group("add"),
			group("remove"),
			group("expandBranch"),
			group("collapseBranch"),
			group("collapseAll"),
			assistant("style"),
			assistant("layout"),
			assistant("projects"),
			assistant("links"),
			assistant("restore"),
			assistant("preview"),
			assistant("stop"),
			assistant("undo"),
			assistant("reject"),
			sync("on"),
			sync("off"),
			sync("start"),
			sync("save"),
			sync("stop"),
			sync("remove"),
		])
			assert.ok(guide.includes(label), `${locale}: ${label}`);
	});
}

test("Walkthroughs have matching sections, localized images and paths back to the reference", () => {
	function outline(locale: keyof typeof guides, other: keyof typeof guides) {
		const file = guides[locale];
		const guide = read(file);
		assert.ok(read(readmes[locale]).includes(`](${main}${file})`));
		assert.ok(guide.includes(`](../${readmes[locale]})`));
		assert.ok(guide.includes(`](${guides[other].slice("docs/".length)})`));
		const pictures = [...guide.matchAll(/!\[([^\]]+)\]\(screenshots\/([\w-]+)-(\w+)\.png\)/g)];
		assert.equal(pictures.length, guide.split("![").length - 1);
		const names = pictures.map(([image, alt, name, language]) => {
			assert.equal(language, locale);
			assert.ok(alt.trim().length > 0);
			const path = `docs/screenshots/${name}-${locale}.png`;
			assert.ok(guide.includes(`[${image}](${main}${path})`), path);
			assert.equal(readFileSync(new URL(path, root)).subarray(0, 8).toString("hex"), "89504e470d0a1a0a", path);
			return name;
		});
		for (const scene of ["before", "after", "matcha", "index", "assistant"]) assert.ok(names.includes(scene), scene);
		return { names, levels: [...guide.matchAll(/^(#+) /gm)].map((match) => match[1]) };
	}
	assert.deepEqual(outline("en", "fr"), outline("fr", "en"));
});

test("README, roadmap and guide links resolve inside the checkout, including GitHub links and accented headings", () => {
	for (const source of [...Object.values(readmes), ...Object.values(guides), "ROADMAP.md"]) {
		for (const [, link] of read(source).matchAll(/\]\(([^)]+)\)/g)) {
			if (link.startsWith("https://") && !link.startsWith(main)) continue;
			const target = link.startsWith(main)
				? new URL(link.slice(main.length), root)
				: new URL(link, new URL(source, root));
			assert.ok(target.href.startsWith(root.href), link);
			const bytes = readFileSync(target);
			if (!target.hash) continue;
			const headings = [...bytes.toString("utf8").matchAll(/^#+ (.+)$/gm)].map(([, heading]) =>
				heading
					.toLowerCase()
					.replace(/[^\p{L}\p{N} _-]/gu, "")
					.replaceAll(" ", "-"),
			);
			assert.ok(headings.includes(decodeURIComponent(target.hash.slice(1))), `${source}: ${link}`);
		}
	}
});
