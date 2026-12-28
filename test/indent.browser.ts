import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import {
	go,
	language,
	ME,
	makeDocument,
	makeProject,
	plugins,
	railTextX,
	select,
	setIndent,
	shot,
	shown,
} from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const live = "[data-tuning-grouped]";
const slider = '[data-tuning-layout="indent"]';
const inset = '[data-tuning-layout="insetFolders"]';
const reset = "[data-tuning-reset-indent]";
const apply = "[data-tuning-apply-layout]";
const cancel = "[data-tuning-cancel-layout]";
const archive = "[data-coding-archive-fold]";
const group = (key: string) => `[data-tuning-group="${key}"] > button`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const arrow = (id: string) => `${fold(id)} > span:last-child`;
const icon = (id: string) => `${fold(id)} [data-tuning-color]`;

test(
	"Grouped indentation · preview, apply, reset and keep the icon column independent of depth",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "3D Models");
			const space = await makeSpace(page, "Espace de test");
			const sub = await makeSpace(page, "Studio", space);
			const resource = await makeDocument(page, space);
			const { first, child } = await page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				const by = { kind: "person", person: page.as.person } as const;
				const root = await things.pi({}, host);
				const first = await makeWorkspace(
					things,
					SessionWorkspace,
					{ workspace: root, by, name: "🎛️ Tuning", input: {} },
					host,
				);
				const child = await makeWorkspace(
					things,
					SessionWorkspace,
					{ workspace: space, by, name: "🚀 Games Review Test", input: {} },
					host,
				);
				return { first: first.workspace, child: child.workspace };
			}, ctx);
			await language(page, "en");
			await page.open(ME);
			await go(page, "typography");
			await b.wait(shown('[data-tuning-status="off"]'));
			await select(page, '[data-tuning-font="rail"]', "mono");
			await go(page, "sidebar");
			await select(page, "[data-tuning-project]", space);
			await b.click('[data-tuning-icon="🧪"]');
			await select(page, "[data-tuning-project]", project);
			await b.click('[data-tuning-icon="🖨️"]');
			await b.click('[data-tuning-mode="grouped"]');
			await b.wait(shown(slider));
			await b.click('[data-tuning-layout="foldResources"]');
			const x = async (selector: string) => (await b.box(selector)).x;
			const previewFolder = '[data-sample-group="projects"] > div > span > svg:last-child';
			const previewChild = '[data-sample-group="projects"] > div > div > span > i';
			const previewStep = async () => (await x(previewChild)) - (await x(previewFolder));
			assert.equal(await previewStep(), 16);
			await setIndent(b, 32);
			assert.equal(await previewStep(), 32);
			await b.click(reset);
			assert.equal(await previewStep(), 16);
			await setIndent(b, 12);
			assert.equal(await previewStep(), 12);
			await b.click(apply);
			await b.wait(shown(live));
			await b.click("[data-me-close]");
			await b.click(fold(space));
			await b.wait(shown(fold(sub)));
			const check = async (step: number, insetOn: boolean) => {
				await b.wait(shown(`[data-coding-thing="${resource}"]`));
				await b.evaluate(
					`Promise.all(document.querySelector('${fold(space)}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
				);
				const base = await railTextX(b, first, "🎛");
				const offset = (await x(icon(space))) - base;
				assert.equal(insetOn ? await x(arrow(space)) : await x(icon(space)), base);
				assert.equal(await x(arrow(space)), await x(arrow(project)));
				assert.equal(await x(icon(sub)), base + offset + step);
				assert.equal(await railTextX(b, child, "🚀"), base + offset + step);
				assert.equal(await railTextX(b, child, "Games"), (await railTextX(b, first, "Tuning")) + offset + step);
				assert.equal(await x(`${group(`resources:${space}`)} [data-coding-group-name]`), base + offset + step);
				assert.equal(
					await x(`[data-coding-thing="${resource}"] [data-coding-row-name]`),
					(await railTextX(b, first, "Tuning")) + offset + 2 * step,
				);
			};
			await b.settled(fold(sub));
			await check(12, true);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 700, y: 500 });
			await shot(page, "indent-12");
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.wait(shown(slider));
			await setIndent(b, 8);
			await b.click(inset);
			await check(12, true);
			await b.click(cancel);
			assert.equal(await previewStep(), 12);
			await setIndent(b, 8);
			await b.click(inset);
			await b.click(apply);
			await b.wait(shown(`${live}:not([data-inset-folders])`));
			await check(8, false);
			await b.click(reset);
			await b.click(inset);
			await b.click(apply);
			await b.wait(shown(`${live}[data-inset-folders]`));
			await check(16, true);
			await b.click("[data-me-close]");
			await page.open("/?app=pi.coding.app");
			await b.wait(shown(fold(sub)));
			await check(16, true);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 700, y: 500 });
			await b.settled(fold(sub));
			await shot(page, "indent-16");
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await setIndent(b, 28);
			await b.click(apply);
			await b.click("[data-me-close]");
			await b.settled(fold(sub));
			await check(28, true);
			await shot(page, "indent-28");
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await setIndent(b, 32);
			await b.click(apply);
			await b.click("[data-me-close]");
			await check(32, true);
			await b.click('[data-coding-things-switch="content"]');
			await b.wait(shown(fold(child)));
			await check(32, true);
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await setIndent(b, 12);
			await b.click('[data-tuning-layout="compact"]');
			await b.click(apply);
			await b.wait(shown(`${live}[data-compact]`));
			await b.click("[data-me-close]");
			await b.settled(fold(sub));
			await check(12, true);
			const inherited = `${group(`resources:${space}:above`)} [data-coding-group-name]`;
			await b.wait(shown(inherited));
			assert.equal(await x(inherited), (await x(icon(space))) + 24);
			await shot(page, "compact-indent");
			await b.click('[data-coding-things-switch="all"]');
			await b.wait(shown('[data-coding-things-switch="none"]'));
			for (const key of ["sessions", "projects", "spaces"]) await b.click(group(key));
			await b.wait(shown("[data-tuning-archive-count]"));
			const pitch = async (start: string, end: string) => (await b.box(end)).y - (await b.box(start)).y;
			const between = await pitch(group("projects"), group("spaces"));
			const finalPitch = await pitch(group("spaces"), archive);
			assert.ok(Math.abs(finalPitch - between) < 0.1, `${finalPitch} vs ${between}`);
			await shot(page, "compact-archive");
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
