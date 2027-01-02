import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, setRowFacts, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, language, ME, makeProject, plugins, ROOT, shown, sourceOnly } from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const toggle = "[data-tuning-tree-activity]";
const tempo = process.env.TUNING_TEMPO;
test("Working marks on folded ancestors, alignment and live appearance", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage(
		{ plugins: [...plugins, companion, ...(tempo ? [tempo] : [])], as: owner, viewport: DESKTOP },
		ctx,
	);
	const b = page.browser;
	try {
		const project = await makeProject(page, "Lab");
		const space = await makeSpace(page, "Studio");
		const inner = await makeSpace(page, "Nested", space);
		const start = (workspace: WorkspaceId) =>
			page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				const { workspace: row } = await makeWorkspace(
					things,
					SessionWorkspace,
					{ workspace, name: "Busy", input: {}, by: { kind: "person", person: page.as.person } },
					host,
				);
				await setRowFacts(things, SessionWorkspace, { row, attention: "working" }, host);
				return row;
			}, ctx);
		const stop = (row: WorkspaceId) =>
			page.server.host.root(
				async (host) => setRowFacts(await host.get(Things, {}), SessionWorkspace, { row, attention: "none" }, host),
				ctx,
			);
		const a = await start(project),
			c = await start(project);
		await start(inner);
		await language(page, "en");
		await page.open(`${ME}/sidebar`);
		await expandSettings(b);
		await b.wait(shown(`${toggle}[aria-checked=false]`));
		await b.click(toggle);
		const mark = (id: WorkspaceId) => `[data-tuning-working="${id}"]`;
		await b.wait(shown(mark(space)));
		await b.wait(shown(mark(project)));
		const fold = `[data-coding-fold="${project}"]`;
		await b.evaluate(
			`(()=>{const f=document.querySelector('${fold}');if(f?.getAttribute('aria-expanded')==='false')f.click();return true})()`,
		);
		const child = `[data-coding-item="${a}"] [data-session-mark="working"] [data-working]`;
		await b.wait(shown(child));
		const center = async (selector: string) => {
			const box = await b.box(selector);
			return box.x + box.width / 2;
		};
		for (const id of [project, space]) assert.equal(await center(`${mark(id)} [data-working]`), await center(child));
		if (tempo) {
			await page.open("/?app=pi.coding.app&modal=pi.chrome.me/tempo");
			await b.wait(shown('[data-tempo-zone="rail"]'));
			await b.click('[data-tempo-zone="rail"]');
			const animation = (selector: string) =>
				`getComputedStyle(document.querySelector('${selector}'),'::before').animationName`;
			for (const choice of ["ring", "wave"]) {
				await b.click(`[data-tempo-choice="${choice}"]`);
				await b.wait(`!!document.querySelector('[data-tempo-rail="${choice}"]')`);
				await b.wait(shown(child));
				const expected = await b.evaluate(animation(child));
				assert.notEqual(expected, "none");
				for (const id of [project, space])
					assert.equal(await b.evaluate(animation(`${mark(id)} [data-working]`)), expected);
			}
			await page.open(`${ME}/sidebar`);
			await expandSettings(b);
			await b.wait(shown(toggle));
		}
		await stop(a);
		await language(page, "fr");
		await b.wait(`document.querySelector('${mark(project)}')?.title==='Un agent travaille dans cette branche'`);
		await stop(c);
		await b.wait(`!document.querySelector('${mark(project)}')`);
		await b.wait(shown(mark(space)));
		await b.click(toggle);
		await b.wait(`!document.querySelector('[data-tuning-working]')`);
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});

const baseline = process.env.TUNING_ACTIVITY_BASE;
if (baseline)
	test("Activity trial preserves existing settings through A → B → A", { skip: BROWSER_SKIP }, async () => {
		const dir = await mkdtemp(join(tmpdir(), "tree-activity-"));
		try {
			await cp(baseline, dir, { recursive: true, filter: sourceOnly });
			const page = await openPage(
				{ plugins: [dir], as: owner, viewport: DESKTOP, ownServer: "Activity settings rollback" },
				ctx,
			);
			const b = page.browser;
			try {
				const manual = "[data-tuning-manual-unread]";
				const open = async () => {
					await page.open(`${ME}/sidebar`);
					await expandSettings(b);
					await b.wait(shown(manual));
				};
				const replace = async (source: string) => {
					await b.open("about:blank");
					await rm(join(dir, "src"), { recursive: true });
					await cp(join(source, "src"), join(dir, "src"), { recursive: true });
					await page.server.apply(ctx);
					await open();
					await b.wait(shown(`${manual}[aria-checked=true]`));
				};
				await open();
				await b.click(manual);
				await b.wait(shown(`${manual}[aria-checked=true]`));
				await replace(ROOT);
				await b.click(toggle);
				await b.wait(shown(`${toggle}[aria-checked=true]`));
				await replace(baseline);
				assert.equal(await b.evaluate(shown(toggle)), false);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
