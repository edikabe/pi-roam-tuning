import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { commandMenu, language, plugins, shown } from "./page.ts";

test("Center long and filtered command menus", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		await language(page, "en");
		await page.open("/?app=pi.coding.app");
		await b.wait(shown("[data-coding-sidebar]"));
		await commandMenu(page, "");
		const centered = `(() => {
			const r = document.querySelector('[data-command-menu]').getBoundingClientRect();
			return r.top >= 0 && Math.abs(r.top + r.bottom - innerHeight) <= 2;
		})()`;
		await b.wait(centered);
		await b.type("[data-command-menu] input", "collapse all");
		await b.wait(shown('[data-command-row="Collapse all in the sidebar"]'));
		await b.wait(centered);
	} finally {
		await page.close(ctx);
	}
});
