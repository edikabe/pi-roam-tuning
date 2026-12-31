import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, go, ME, makeProject, openDrawer, plugins, select, shot, shown } from "./page.ts";

const portrait = { width: 820, height: 1180, phone: true };
const landscape = { width: 1180, height: 820, phone: true };

test(
	"Folder icons: touch aligns arrows, icons and labels with the native grid; desktop can switch back to native hover",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: portrait }, ctx);
		const b = page.browser;
		try {
			const emoji = await makeProject(page, "Homelab");
			const line = await makeProject(page, "Network");
			const colored = await makeProject(page, "Studio");
			const plain = await makeProject(page, "Untouched");
			const fold = (id: string) => `[data-coding-fold="${id}"]`;
			const glyph = (id: string) => `${fold(id)} [data-tuning-color]`;
			const chevron = (id: string) => `${fold(id)} > span[aria-hidden] > svg`;
			const label = (id: string) => `[data-coding-row="${id}"]`;
			async function checkTouch() {
				// The rotation belongs to the chevron's parent, not the SVG: wait for it
				// before measuring its bounding box (diagonals temporarily run wider).
				await b.evaluate(
					`Promise.all(document.querySelector('${fold(emoji)}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
				);
				const plainLabel = await b.box(label(plain));
				const plainArrow = await b.box(chevron(plain));
				assert.ok(await b.evaluate(`matchMedia('(hover: none)').matches`));
				assert.equal(await b.evaluate(`document.querySelector('${glyph(emoji)}').textContent`), "🛠️");
				for (const id of [emoji, line, colored]) {
					assert.ok(
						await b.evaluate(shown(glyph(id))),
						`Touch hides the custom icon on ${await b.text(label(id))}`,
					);
					assert.ok(await b.evaluate(shown(chevron(id))));
					const icon = await b.box(glyph(id)),
						arrow = await b.box(chevron(id)),
						name = await b.box(label(id));
					assert.ok(
						Math.abs(name.x - plainLabel.x) < 0.5,
						`Folder label starts at ${name.x} instead of ${plainLabel.x}`,
					);
					assert.ok(arrow.x >= -0.5, `Chevron clipped at ${arrow.x}`);
					assert.ok(
						Math.abs(arrow.x - plainArrow.x) < 0.5,
						`Chevron starts at ${arrow.x} instead of ${plainArrow.x}`,
					);
					assert.ok(
						icon.width >= 16 &&
							arrow.width >= 12 &&
							arrow.x + arrow.width <= icon.x + 0.5 &&
							icon.x + icon.width < name.x,
					);
				}
				assert.ok(await b.evaluate(shown(chevron(plain))));
				assert.ok(await b.evaluate(shown(glyph(plain))));
				const badge = await b.box(`${glyph(emoji)} > span`);
				const icon = await b.box(glyph(emoji));
				assert.ok(badge.width <= icon.width && badge.height <= icon.height);
			}
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.wait(shown(label(plain)));
			const nativeText = await b.box(label(plain));
			const nativeLead = await b.box(chevron(plain));
			assert.equal(await b.evaluate(shown(glyph(plain))), false);
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await go(page, "sidebar");
			// This switch only affects a pointer. On touch, visible icons still need their own arrows.
			await b.click("[data-tuning-chevrons]");
			await b.wait(shown('[data-tuning-chevrons][aria-checked="false"]'));
			await select(page, "[data-tuning-project]", emoji);
			await b.click('button[data-tuning-color="orange"]');
			await b.click('[data-tuning-icon="🛠️"]');
			await select(page, "[data-tuning-project]", line);
			await b.click('[data-tuning-icon="line-lan"]');
			await select(page, "[data-tuning-project]", colored);
			await b.click('button[data-tuning-color="mint"]');
			await b.click("[data-me-close]");
			await b.settled(fold(emoji));
			await checkTouch();
			assert.equal((await b.box(label(emoji))).x, nativeText.x);
			assert.equal((await b.box(glyph(emoji))).x, nativeLead.x);
			await shot(page, "folders-tablet");
			await b.click(glyph(emoji));
			await b.wait(shown(`${fold(emoji)}[aria-expanded="true"]`));
			await b.settled(chevron(emoji));
			await checkTouch();
			await b.click(chevron(emoji));
			await b.wait(shown(`${fold(emoji)}[aria-expanded="false"]`));
			await b.size(landscape);
			await b.settled(fold(emoji));
			await checkTouch();
			await shot(page, "folders-landscape");
			await b.size(PHONE);
			await openDrawer(b);
			await b.settled(fold(emoji));
			await checkTouch();
			await shot(page, "folders-phone");
			// Pointer with hover, at the same tablet width.
			await b.size({ ...portrait, phone: false });
			await b.wait(`matchMedia('(hover: hover)').matches`);
			await b.settled(fold(emoji));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			await b.wait(shown(glyph(emoji)));
			assert.equal(await b.evaluate(shown(chevron(emoji))), false);
			const box = await b.box(label(emoji));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 2, y: box.y + 2 });
			await b.wait(shown(chevron(emoji)));
			assert.equal(await b.evaluate(shown(glyph(emoji))), false);
			await b.size(portrait);
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click("[data-tuning-folders]");
			await b.click("[data-me-close]");
			await b.settled(fold(emoji));
			assert.equal(await b.evaluate(shown(glyph(emoji))), false);
			assert.ok(await b.evaluate(shown(chevron(emoji))));
			assert.equal((await b.box(label(emoji))).x, nativeText.x);
			assert.equal(await b.evaluate(shown(glyph(plain))), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
