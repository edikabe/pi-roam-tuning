import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { Sample } from "./fixture/contract.ts";
import {
	expandSettings,
	go,
	language,
	ME,
	makeProject,
	offer,
	plugins,
	railTextX,
	select,
	shot,
	shown,
} from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const name = (id: string) => `[data-coding-row="${id}"] [data-coding-row-name]`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
test(
	"Rail grid: desktop session titles line up with resources and folders at their actual depth",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [...plugins, companion, join(import.meta.dirname, "fixture")], as: owner, viewport: DESKTOP },
			ctx,
		);
		const b = page.browser;
		try {
			await b.call("Emulation.setDeviceMetricsOverride", {
				width: DESKTOP.width,
				height: DESKTOP.height,
				deviceScaleFactor: 2,
				mobile: false,
			});
			const folder = await makeProject(page, "Games");
			const space = await makeSpace(page, "Espace de test");
			const { thing, emoji, plain, nested, game, flag } = await page.server.host.root(async (root) => {
				const things = await root.get(Things, {});
				const workspace = await things.pi({}, root);
				const by = { kind: "person", person: page.as.person } as const;
				const thing = (await makeThing(things, Sample, { workspace, name: "Pangolin", input: {}, by }, root)).thing;
				const session = async (name: string, place: WorkspaceId = workspace) =>
					(await makeWorkspace(things, SessionWorkspace, { workspace: place, name, input: {}, by }, root))
						.workspace;
				const game = await session("🌊 Ondes", folder);
				await makeThing(things, Sample, { workspace: game, name: "Vite Dev Server", input: {}, by }, root);
				return {
					thing,
					game,
					flag: await session("🚩Puttmare", folder),
					emoji: await session("🎛️ Tuning de Pi Roam"),
					plain: await session("Pangolin — Modification"),
					nested: await session("🔨 Jeu de tape-taupe", folder),
				};
			}, ctx);
			await language(page, "fr");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown("[data-tuning-collection]"));
			await select(page, "[data-tuning-collection]", "themeWarm");
			await b.click('[data-skin="cherry"]');
			await go(page, "sidebar");

			await b.wait(shown('[data-tuning-status="off"]'));
			await select(page, "[data-tuning-project]", space);
			await b.click('[data-tuning-icon="🧪"]');
			await select(page, "[data-tuning-project]", folder);
			await b.click('[data-tuning-icon="🎮"]');
			await b.wait(shown('[data-tuning-align][aria-checked="true"]'));
			await shot(page, "mac-settings");
			const panelHas = (value: string) =>
				`document.querySelector('[data-tuning-panel]').textContent.includes(${JSON.stringify(value)})`;
			await language(page, "en");
			await b.wait(panelHas("Align conversation titles"));
			await b.wait(panelHas("including on touchscreens"));
			await language(page, "fr");
			await b.wait(panelHas("Aligner les titres des discussions"));
			await b.wait(panelHas("y compris sur écran tactile"));
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await b.click("[data-me-close]");
			await b.wait(shown(fold(folder)));
			await b.wait(shown('[data-coding-things-switch="content"]'));
			await b.click("[data-coding-things-switch]");
			await b.wait(shown('[data-coding-things-switch="all"]'));
			await b.wait(shown(`[data-coding-thing="${thing}"]`));
			await b.drag("[data-coding-splitter]", 410, 235);
			await b.click(fold(folder));
			await b.wait(shown(name(nested)));
			await b.click(fold(game));
			await b.wait(shown(`${fold(game)}[aria-expanded="true"]`));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			await b.settled(name(emoji));
			await b.settled(fold(game));
			await b.evaluate(
				`Promise.all(document.querySelector('${fold(game)}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
			);
			await shot(page, "rail");
			// No changes to the underlying session title, even when both enhancements are off.
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.click("[data-tuning-align]");
			await b.click("[data-tuning-chevrons]");
			await b.click("[data-me-close]");
			await b.settled(name(emoji));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			await shot(page, "rail-native");
			assert.equal(await b.text(name(emoji)), "🎛️ Tuning de Pi Roam");
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.click("[data-tuning-align]");
			await b.click("[data-tuning-chevrons]");
			await b.click("[data-me-close]");
			await b.settled(name(emoji));
			const x = (id: string, part: string) => railTextX(b, id, part);
			const start = (await b.box(`${fold(folder)} [data-tuning-color]`)).x;
			const label = await x(folder, "Games");
			assert.deepEqual(
				{
					thing: (await b.box(`[data-coding-thing="${thing}"] [data-coding-row-name]`)).x,
					plain: await x(plain, "Pangolin"),
					icon: await x(emoji, "🎛"),
					title: await x(emoji, "Tuning"),
					nested: await x(nested, "Jeu"),
					flag: await x(flag, "Puttmare"),
				},
				{
					thing: label,
					plain: label,
					icon: start,
					title: label,
					nested: 2 * label - start,
					flag: 2 * label - start,
				},
			);
			const arrow = (id: string) => `${fold(id)} > span[aria-hidden] > svg`;
			assert.ok(await b.evaluate(shown(arrow(folder))));
			assert.ok(await b.evaluate(shown(arrow(space))));
			assert.equal((await b.box(arrow(folder))).x, (await b.box(arrow(space))).x);
			assert.equal(await x(space, "Espace"), label);
			assert.ok(await b.evaluate(shown(arrow(game))));
			assert.ok(!(await b.evaluate(shown(arrow(emoji)))));
			assert.equal(await b.text(name(emoji)), "🎛️ Tuning de Pi Roam");
			assert.equal(await b.text(name(flag)), "🚩Puttmare");
			await b.click(arrow(game));
			await b.wait(shown(`${fold(game)}[aria-expanded="false"]`));
			const moveTo = async (id: string) => {
				const box = await b.box(name(id));
				await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 2, y: box.y + 2 });
			};
			await moveTo(emoji);
			await b.wait(shown(arrow(emoji)));
			assert.equal(await x(emoji, "Tuning"), label);
			await b.click(arrow(emoji));
			await b.wait(shown(`${fold(emoji)}[aria-expanded="true"]`));
			await b.click(arrow(emoji));
			await b.wait(shown(`${fold(emoji)}[aria-expanded="false"]`));
			// Native rename changes the same text node. The icon marker must follow it in both directions.
			async function rename(value: string) {
				await moveTo(plain);
				const more = `[data-coding-item="${plain}"] [data-coding-more]`;
				await b.wait(shown(more));
				await b.click(more);
				const action = '[data-coding-action="pi.coding.rename"]';
				await b.wait(shown(action));
				await b.click(action);
				await b.wait(shown("[data-coding-rename]"));
				await b.evaluate(`document.querySelector('[data-coding-rename]').select()`);
				await b.call("Input.insertText", { text: value });
				await b.enter();
				await b.wait(`document.querySelector('${name(plain)}')?.textContent===${JSON.stringify(value)}`);
			}
			await rename("👨🏽‍💻 Outils");
			await b.wait(shown(`${name(plain)}[data-tuning-session-label="emoji"]`));
			assert.equal(await x(plain, "Outils"), label);
			await rename("3D Models");
			await b.wait(shown(`${name(plain)}[data-tuning-session-label="plain"]`));
			assert.equal(await x(plain, "3D"), label);
			for (const mode of ["none", "content", "all"]) {
				await b.click("[data-coding-things-switch]");
				await b.wait(shown(`[data-coding-things-switch="${mode}"]`));
				await b.wait(shown(name(nested)));
				assert.equal(await x(emoji, "Tuning"), label, mode);
				assert.equal(await x(nested, "Jeu"), 2 * label - start, mode);
				assert.equal(await x(plain, "3D"), label, mode);
			}
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.click("[data-tuning-align]");
			await b.wait(`!document.querySelector('[data-tuning-session-label]')`);
			assert.equal(await x(emoji, "🎛"), label);
			assert.ok(await b.evaluate(shown(arrow(folder))));
			await b.click("[data-tuning-chevrons]");
			await b.wait(`!(${shown(arrow(folder))})`);
			await b.click("[data-tuning-align]");
			await b.wait(shown(`${name(emoji)}[data-tuning-session-label="emoji"]`));
			assert.equal(await x(emoji, "Tuning"), label);
			assert.equal(await b.evaluate(shown(arrow(folder))), false);
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "system");
			await select(page, '[data-tuning-size="rail"]', "larger");
			await b.click("[data-me-close]");
			await b.settled(name(emoji));
			assert.equal(await x(emoji, "Tuning"), label);
			assert.equal(await x(nested, "Jeu"), 2 * label - start);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Rail grid: Assistant can preview sidebar options without persisting them, and undo restores automatic defaults",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Home");
			await language(page, "en");
			await offer(
				page,
				`return await tools.edikabe__tuning__tools__propose({alignSessions:false,showChevrons:false})`,
			);
			const arrow = `${fold(project)} > span[aria-hidden] > svg`;
			const marker = "[data-tuning-align-sessions]";
			const stored = `Object.keys(localStorage).filter(key=>key.includes(':edikabe.tuning.')).sort()`;
			const before = await b.evaluate(stored);
			assert.ok(await b.evaluate(shown(arrow)));
			assert.match(await b.text("[data-tuning-review]"), /Align conversation titles/);
			await b.click("[data-tuning-try]");
			await b.wait(`!document.querySelector('${marker}')`);
			await b.wait(`!(${shown(arrow)})`);
			assert.deepEqual(await b.evaluate(stored), before);
			await b.click("[data-tuning-apply]");
			await b.wait(shown("[data-tuning-undo]"));
			assert.equal(await b.evaluate(shown(arrow)), false);
			await b.click("[data-tuning-undo]");
			await b.wait(`!!document.querySelector('${marker}')`);
			await b.wait(shown(arrow));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
