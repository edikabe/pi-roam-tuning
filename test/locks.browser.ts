import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, Workspace, withTicks } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, language, ME, makeProject, makeSession, ROOT, shown, sourceOnly } from "./page.ts";
import { companion, makeSpace } from "./space.ts";

test(
	"Sidebar locks: private conversations, projects and spaces, reversible across reload and A → B → A",
	{ skip: BROWSER_SKIP },
	async () => {
		const previous = process.env.TUNING_LOCKS_PREVIOUS;
		const dir = await mkdtemp(join(tmpdir(), "tuning-locks-"));
		try {
			const stage = async (source: string) => cp(source, dir, { recursive: true, filter: sourceOnly });
			await stage(previous ?? ROOT);
			const page = await openPage(
				{
					plugins: [TEST_MODEL_PROVIDER, companion, dir],
					as: owner,
					viewport: DESKTOP,
					ownServer: "Private rollback",
				},
				ctx,
			);
			const b = page.browser;
			try {
				const session = await makeSession(page);
				const folder = await makeProject(page, "Private project", true);
				const space = await makeSpace(page, "Private space");
				const rows = [session, folder, space];
				const client = await page.server.client(page.as, ctx);
				await client.root(async (host) => {
					for (const workspace of [session, space]) {
						const live = await host.get(Workspace, { workspace });
						await withTicks(live, "share")!.setPrivate({ private: true }, host);
					}
				}, ctx);
				const lock = (id: string) => `[data-coding-row="${id}"] + span [data-coding-access="private"]`;
				const clipped = (id: string) =>
					`getComputedStyle(document.querySelector('${lock(id)}')).clipPath !== 'none'`;
				const toggle = "[data-tuning-locks]";
				async function open() {
					await page.open(`${ME}/sidebar`);
					await expandSettings(b);
					await b.wait(shown("[data-tuning-align]"));
					for (const id of rows) await b.wait(shown(lock(id)));
				}
				async function swap(source: string) {
					await b.open("about:blank");
					await rm(join(dir, "src"), { recursive: true });
					await stage(source);
					await page.server.apply(ctx);
					await open();
				}
				await language(page, "en");
				await open();
				if (previous) {
					await b.click("[data-tuning-align]");
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
					await swap(ROOT);
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
				}
				await b.wait(shown(`${toggle}[aria-checked=false]`));
				for (const id of rows) assert.equal(await b.evaluate(clipped(id)), false);
				await b.wait(`document.body.textContent.includes('Hide locks on conversations, projects and spaces')`);
				await language(page, "fr");
				await b.wait(
					`document.body.textContent.includes('Masquer les cadenas des discussions, projets et espaces')`,
				);
				await b.click(toggle);
				for (const id of rows) await b.wait(clipped(id));

				// Exercise the combined bolt + lock shape without requesting an elevation.
				assert.deepEqual(
					await b.evaluate(`(() => {
const original = document.querySelector('${lock(session)}');
const mark = original.cloneNode(true);
original.after(mark);
try {
mark.dataset.codingAccess = 'shared';
const shared = getComputedStyle(mark).clipPath;
mark.dataset.codingAccess = 'private';
mark.dataset.codingAccessElevated = '1';
mark.prepend(mark.firstElementChild.cloneNode(true));
return [shared, getComputedStyle(mark).clipPath, getComputedStyle(mark.firstElementChild).display !== 'none', getComputedStyle(mark.lastElementChild).display];
} finally { mark.remove(); }
})()`),
					["none", "none", true, "none"],
				);

				await open();
				for (const id of rows) await b.wait(clipped(id));
				await b.click(toggle);
				for (const id of rows) await b.wait(`!(${clipped(id)})`);
				if (previous) {
					await b.click(toggle);
					for (const id of rows) await b.wait(clipped(id));
					await swap(previous);
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
					for (const id of rows) assert.equal(await b.evaluate(clipped(id)), false);
				}
				assert.deepEqual(b.errors, []);
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	},
);
