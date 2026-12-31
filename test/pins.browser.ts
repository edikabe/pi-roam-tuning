import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { Sample } from "./fixture/contract.ts";
import { expandSettings, go, language, ME, plugins, railTextX, scheme, select, shot, shown } from "./page.ts";

const row = (id: string) => `[data-coding-row="${id}"]`;
const label = (id: string) => `${row(id)} [data-coding-row-name]`;
const pinned = (id: string) => `[data-coding-pinned-item="${id}"]`;
test(
	"Pinned grid: pins and differently sized emoji align with unpinned sessions and resources",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage(
			{ plugins: [...plugins, join(import.meta.dirname, "fixture")], as: owner, viewport: DESKTOP },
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
			const { thing, pin, wide, plain, star, narrow } = await page.server.host.root(async (root) => {
				const things = await root.get(Things, {});
				const workspace = await things.pi({}, root);
				const by = { kind: "person", person: page.as.person } as const;
				const thing = (await makeThing(things, Sample, { workspace, name: "Pangolin", input: {}, by }, root)).thing;
				const session = async (name: string) =>
					(await makeWorkspace(things, SessionWorkspace, { workspace, name, input: {}, by }, root)).workspace;
				return {
					thing,
					pin: await session("🎛️ Tuning de Pi Roam"),
					star: await session("🌌 Thème sur mesure"),
					narrow: await session("👥 Profils dans Pi"),
					plain: await session("Pangolin — Modification"),
					wide: await session("💬 Suivi des sessions"),
				};
			}, ctx);
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await scheme(page, "dark");
			await select(page, "[data-tuning-collection]", "themeCreative");
			await b.click('[data-skin="synthwave"]');
			await b.wait(shown('[data-tuning-status="off"]'));
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await b.click("[data-me-close]");
			await b.wait(shown('[data-coding-things-switch="content"]'));
			await b.click("[data-coding-things-switch]");
			await b.wait(shown('[data-coding-things-switch="all"]'));
			async function toggle(id: string, action: "pin" | "unpin") {
				const box = await b.box(label(id));
				await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 2, y: box.y + 2 });
				const more = `${action === "pin" ? `[data-coding-item="${id}"]` : pinned(id)} [data-coding-more]`;
				await b.wait(shown(more));
				await b.click(more);
				const button = `[data-coding-action="pi.coding.${action}"]`;
				await b.wait(shown(button));
				await b.click(button);
				await b.wait(shown(action === "pin" ? pinned(id) : `[data-coding-item="${id}"]`));
			}
			await toggle(star, "pin");
			await toggle(pin, "pin");
			await b.click(row(pin));
			await b.wait(shown(`${row(pin)}[aria-current="page"]`));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			// Model an emoji font whose advance is 3 CSS pixels wider than the rail's icon column.
			await b.evaluate(
				`(()=>{const s=new CSSStyleSheet();s.replaceSync('${label(wide)}::first-letter {letter-spacing:3px!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,s];return true;})()`,
			);
			await b.settled(label(wide));
			await b.settled(label(pin));
			await shot(page, "pins");
			const x = (id: string, part: string) => railTextX(b, id, part);
			const title = (await b.box(`[data-coding-thing="${thing}"] [data-coding-row-name]`)).x;
			const icon = (await b.box(`[data-coding-item="${thing}"] svg`)).x;
			assert.deepEqual(
				{
					pinnedEmoji: await x(pin, "🎛"),
					pinnedTitle: await x(pin, "Tuning"),
					regularTitle: await x(wide, "Suivi"),
					plainTitle: await x(plain, "Pangolin"),
				},
				{ pinnedEmoji: icon, pinnedTitle: title, regularTitle: title, plainTitle: title },
			);
			// Opening All things must not take another icon column from long titles.
			const fit = () =>
				b.evaluate<number>(
					`(()=>{const n=document.querySelector('${label(plain)}');return n.scrollWidth-n.clientWidth})()`,
				);
			const clipped = await fit();
			// Vary width in both directions while the active conversation stays pinned.
			const widths = async (px: number) =>
				b.evaluate(
					`(()=>{const s=document.adoptedStyleSheets.at(-1);s.replaceSync('[data-coding-row-name]::first-letter {letter-spacing:${px}px!important}');return true;})()`,
				);
			for (const px of [-4, 3, 0]) {
				await widths(px);
				assert.equal(
					await b.evaluate(
						`getComputedStyle(document.querySelector('${label(wide)}'),'::first-letter').letterSpacing`,
					),
					px ? `${px}px` : "normal",
				);
				assert.equal(await x(pin, "Tuning"), title);
				assert.equal(await x(star, "Thème"), title);
				assert.equal(await x(narrow, "Profils"), title);
				assert.equal(await x(wide, "Suivi"), title);
			}
			assert.equal(await b.text(label(pin)), "🎛️ Tuning de Pi Roam");
			await b.click("[data-coding-things-switch]");
			await b.wait(shown('[data-coding-things-switch="none"]'));
			assert.equal(clipped, await fit());
			await toggle(plain, "pin");
			assert.equal(await x(plain, "Pangolin"), title);
			// Pinned sessions also need an icon column on touch when resources are hidden.
			await b.size({ width: 820, height: 1180, phone: true });
			await b.wait(`matchMedia('(hover: none)').matches`);
			await b.settled(label(plain));
			assert.equal(await x(plain, "Pangolin"), title);
			assert.equal(await x(pin, "Tuning"), title);
			await b.size(DESKTOP);
			await b.wait(`matchMedia('(hover: hover)').matches`);
			for (const mode of ["content", "all"]) {
				await b.click("[data-coding-things-switch]");
				await b.wait(shown(`[data-coding-things-switch="${mode}"]`));
			}
			await toggle(pin, "unpin");
			assert.equal(await x(pin, "Tuning"), title);
			await toggle(pin, "pin");
			assert.equal(await x(pin, "Tuning"), title);
			for (const mode of ["none", "content", "all"]) {
				await b.click("[data-coding-things-switch]");
				await b.wait(shown(`[data-coding-things-switch="${mode}"]`));
				assert.equal(await x(plain, "Pangolin"), title);
				assert.equal(await x(pin, "Tuning"), title);
				assert.equal(await x(narrow, "Profils"), title);
			}
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.click("[data-tuning-align]");
			await b.wait(`!document.querySelector('[data-tuning-session-label]')`);
			assert.equal(await x(pin, "🎛"), title);
			await b.click("[data-tuning-align]");
			await b.wait(shown(`${pinned(pin)} [data-tuning-session-label="emoji"]`));
			assert.equal(await x(pin, "Tuning"), title);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
