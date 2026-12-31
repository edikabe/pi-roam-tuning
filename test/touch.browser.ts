import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { Sample } from "./fixture/contract.ts";
import { expandSettings, go, ME, makeProject, openDrawer, plugins, railTextX, select, shot, shown } from "./page.ts";

const portrait = { width: 820, height: 1180, phone: true };
const landscape = { width: 1180, height: 820, phone: true };
const label = (id: string) => `[data-coding-row="${id}"] [data-coding-row-name]`;

test(
	"Touch grid: titles without emoji keep their column on tablet, phone and pointer in all resource modes",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [...plugins, join(import.meta.dirname, "fixture")], as: owner, viewport: portrait },
			ctx,
		);
		const b = page.browser;
		try {
			const folder = await makeProject(page, "Games");
			const { plain, withEmoji, thing, nested } = await page.server.host.root(async (root) => {
				const things = await root.get(Things, {});
				const workspace = await things.pi({}, root);
				const by = { kind: "person", person: page.as.person } as const;
				const session = async (name: string, place = workspace) =>
					(await makeWorkspace(things, SessionWorkspace, { workspace: place, name, input: {}, by }, root))
						.workspace;
				return {
					thing: (await makeThing(things, Sample, { workspace, name: "Pangolin", input: {}, by }, root)).thing,
					plain: await session("Pangolin — Modification"),
					withEmoji: await session("🎛️ Tuning de Pi Roam"),
					nested: await session("Puttmare", folder),
				};
			}, ctx);
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await select(page, "[data-tuning-collection]", "themeWarm");
			await b.click('[data-skin="cherry"]');
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await go(page, "sidebar");
			await select(page, "[data-tuning-project]", folder);
			await b.click('[data-tuning-icon="🎮"]');
			const x = (id: string, part: string) => railTextX(b, id, part);
			await b.wait(shown('[data-tuning-align][aria-checked="true"]'));
			await b.wait(shown(label(plain)));
			await b.click("[data-tuning-align]");
			await b.wait(`!document.querySelector('[data-tuning-session-label]')`);
			assert.equal(
				await x(plain, "Pangolin"),
				(await b.box(`[data-coding-fold="${folder}"] [data-tuning-color]`)).x,
			);
			await b.click("[data-tuning-align]");
			await b.wait(shown(`${label(plain)}[data-tuning-session-label="plain"]`));
			assert.equal(await x(plain, "Pangolin"), await x(folder, "Games"));
			await b.click("[data-me-close]");
			const fold = (id: string) => `[data-coding-fold="${id}"]`;
			const mode = (value: string) => `[data-coding-things-switch="${value}"]`;
			await b.wait(shown(mode("content")));
			await b.click(fold(folder));
			await b.wait(shown(label(nested)));
			const positions = async () => ({
				plain: await x(plain, "Pangolin"),
				emoji: await x(withEmoji, "Tuning"),
				nested: await x(nested, "Puttmare"),
			});
			// Compare at the exact same width: changing only hover support must not move any title.
			await b.settled(label(plain));
			await shot(page, "tablet");
			const touch = await positions();
			await b.size({ ...portrait, phone: false });
			await b.wait(`matchMedia('(hover: hover)').matches`);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			await b.settled(label(plain));
			await shot(page, "pointer");
			const titles = await positions();
			const column = await x(folder, "Games");
			const icon = (await b.box(`${fold(folder)} [data-tuning-color]`)).x;
			assert.deepEqual(titles, { plain: column, emoji: column, nested: 2 * column - icon });
			assert.deepEqual(touch, titles);
			for (const viewport of [portrait, landscape, PHONE]) {
				await b.size(viewport);
				if (viewport === PHONE) await openDrawer(b);
				await b.wait(`matchMedia('(hover: none)').matches`);
				await b.settled(label(plain));
				const title = await x(folder, "Games");
				const start = (await b.box(`${fold(folder)} [data-tuning-color]`)).x;
				for (const value of ["all", "none", "content"]) {
					await b.click("[data-coding-things-switch]");
					await b.wait(shown(mode(value)));
					await b.wait(shown(label(nested)));
					assert.deepEqual(
						await positions(),
						{ plain: title, emoji: title, nested: 2 * title - start },
						`${viewport.width}: ${value}`,
					);
					if (value === "all") {
						const arrow = `${fold(plain)} > span[aria-hidden] > svg`;
						await b.wait(shown(arrow));
						// Pi extends the button with ::after on phones; the SVG itself is not the tap target.
						const box = await b.box(arrow);
						assert.ok(box.x >= 0 && box.x + box.width <= start);
						await b.click(fold(plain));
						await b.wait(shown(`${fold(plain)}[aria-expanded="true"]`));
						assert.equal(await x(plain, "Pangolin"), title);
						await b.click(fold(plain));
						await b.wait(shown(`${fold(plain)}[aria-expanded="false"]`));
					}
					if (value === "content")
						assert.equal((await b.box(`[data-coding-thing="${thing}"] [data-coding-row-name]`)).x, title);
				}
				assert.equal(await b.text(label(plain)), "Pangolin — Modification");
			}
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
