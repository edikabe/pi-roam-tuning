import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { language, makeSession, plugins, ROOT, select, shown, sourceOnly } from "./page.ts";

const button = '[data-tuning-banner="pi.chrome.plugins"]';
const toggle = "[data-tuning-banner-apps]";
const dock = '[data-tuning-link="pi.chrome.plugins"]';
test("title bar follows dock and browser switch, including live language changes", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		const session = await makeSession(page);
		await language(page, "en");
		await page.open(`/at/w/${session}?app=pi.coding.app`);
		await b.wait(shown(button));
		assert.equal(await b.evaluate(`document.querySelectorAll('${button}').length`), 1);
		await b.click("[data-tuning-manage]");
		await b.wait(shown(toggle));
		await b.wait(`document.body.innerText.includes('Show dock apps')`);
		await language(page, "fr");
		await b.wait(`document.body.innerText.includes('Afficher les apps du dock')`);
		await b.click(toggle);
		await b.wait(`!document.querySelector('${button}')`);
		await b.wait(shown(dock));
		await b.reload();
		await b.wait(shown(`${toggle}[aria-checked="false"]`));
		await b.click(toggle);
		await b.wait(shown(button));
		await b.click("[data-tuning-show-dock]");
		await b.wait(`!document.querySelector('${button}')`);
		await b.click("[data-tuning-show-dock]");
		await b.click("[data-me-close]");
		await b.wait(shown(button));
		await b.click(button);
		await b.wait(shown("[data-chrome-plugins]"));
	} finally {
		await page.close(ctx);
	}
});
const previous = process.env.TUNING_BANNER_BASE;
if (previous)
	test("title bar A → B → A keeps the dock", { skip: BROWSER_SKIP }, async () => {
		const dir = await mkdtemp(join(tmpdir(), "banner-"));
		try {
			await cp(previous, dir, { recursive: true, filter: sourceOnly });
			const page = await openPage(
				{
					plugins: [TEST_MODEL_PROVIDER, dir],
					as: owner,
					viewport: DESKTOP,
					ownServer: "Isolated title bar rollback",
				},
				ctx,
			);
			const b = page.browser;
			try {
				const path = "/?app=pi.coding.app";
				await page.open(path);
				await b.wait(shown(dock));
				for (const source of [ROOT, previous]) {
					await b.open("about:blank");
					await rm(join(dir, "src"), { recursive: true });
					await cp(join(source, "src"), join(dir, "src"), { recursive: true });
					await page.server.apply(ctx);
					await page.open(path);
					await b.wait(shown(dock));
					if (source === ROOT) {
						await b.wait(shown(button));
						await b.click("[data-tuning-manage]");
						await b.wait(shown(toggle));
						await b.click(toggle);
						await b.wait(`!document.querySelector('${button}')`);
					} else {
						await b.click("[data-tuning-manage]");
						await b.wait(shown("[data-tuning-show-dock]"));
						assert.ok(await b.evaluate(`!document.querySelector('${toggle}')`));
					}
				}
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
const companions = process.env.TUNING_BANNER_PLUGINS;
if (companions)
	test("session exposes Tasks, Agents, Routines and Plugins once each", { skip: BROWSER_SKIP }, async () => {
		const dir = await mkdtemp(join(tmpdir(), "banner-apps-"));
		try {
			const paths = [];
			for (const name of ["tasks", "agents-activity", "routines"]) {
				const target = join(dir, name);
				await cp(join(companions, name), target, { recursive: true, filter: sourceOnly });
				paths.push(target);
			}
			const page = await openPage({ plugins: [...plugins, ...paths], as: owner, viewport: DESKTOP }, ctx);
			const b = page.browser;
			try {
				await page.open(`/at/w/${await makeSession(page)}?app=pi.coding.app`);
				await b.wait(shown(button));
				await b.click("[data-tuning-manage]");
				await b.wait(shown("[data-tuning-add]"));
				await select(page, "[data-tuning-add]", "app:edikabe.routines.app");
				await b.wait(shown('[data-tuning-link="edikabe.routines.app"]'));
				await b.click("[data-me-close]");
				const tasks = '[data-tuning-banner="edikabe.tasks.app"]';
				for (const selector of [tasks, button, "[data-agents-shortcut]", "[data-routines-shortcut]"])
					await b.wait(shown(selector));
				assert.equal(await b.evaluate(`document.querySelectorAll('[data-tuning-banner]').length`), 2);
				await b.click(tasks);
				await b.wait(shown("[data-tasks-pane]"));
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
