import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, type Browser, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { go, language, ME, makeDocument, makeProject, openDrawer, plugins, select, shot, shown } from "./page.ts";
import { companion, makeSpace } from "./space.ts";

const group = (key: string) => `[data-tuning-group="${key}"]`;
const item = (id: string) => `[data-coding-item="${id}"]`;
const fold = (id: string) => `[data-coding-fold="${id}"]`;
const apply = "[data-tuning-apply-layout]";
const grouped = "[data-tuning-grouped]";
const mode = '[data-tuning-mode="grouped"]';

// Compare the text column, not the full-width button, with a real icon in this rail.
async function checkHeadings(b: Browser, keys: string[], icon: string) {
	const left = (await b.box(icon)).x;
	for (const key of keys) {
		const button = `${group(key)} > button`;
		const title = `${button} > [data-coding-group-name]`;
		const arrow = await b.box(`${button} > svg`);
		assert.ok(
			arrow.x >= 0 && arrow.x + arrow.width <= left,
			`${key}: chevron ${arrow.x} + ${arrow.width}, icon ${left}`,
		);
		assert.equal((await b.box(title)).x, left, key);
		assert.equal(await b.evaluate(`getComputedStyle(document.querySelector('${title}')).fontWeight`), "700", key);
	}
}

test(
	"Group by type · preview, nesting, native pins, favorites, history and return to native",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [...plugins, companion], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const project = await makeProject(page, "Tuning");
			const space = await makeSpace(page, "Studio");
			const sub = await makeSpace(page, "Design", space);
			const { root, session, nested, pin } = await page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				const root = await things.pi({}, host);
				const conversation = async (name: string, workspace = root) =>
					(
						await makeWorkspace(
							things,
							SessionWorkspace,
							{ workspace, name, input: {}, by: { kind: "person", person: page.as.person } },
							host,
						)
					).workspace;
				return {
					root,
					session: await conversation("Idées de voyage"),
					nested: await conversation("🎛️ Planification", project),
					pin: await conversation("Recettes"),
				};
			}, ctx);
			const thing = await makeDocument(page, root);
			const child = await makeDocument(page, project);
			const nestedThing = await makeDocument(page, sub);
			await language(page, "fr");
			await page.open(ME);
			await go(page, "typography");
			await select(page, '[data-tuning-font="rail"]', "mono");
			await go(page, "sidebar");
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click(mode);
			await b.wait(shown("[data-tuning-group-preview]"));
			const bubbleSetting = `document.querySelector('[data-tuning-layout="bubbles"]').parentElement.textContent`;
			assert.match(await b.evaluate<string>(bubbleSetting), /Afficher une bulle/);
			const indentLabel = `document.querySelector('[data-tuning-layout="indent"]').getAttribute('aria-label')`;
			assert.equal(await b.evaluate(indentLabel), "Retrait par niveau");
			assert.equal(await b.evaluate(shown(grouped)), false);
			await language(page, "en");
			await b.wait(`document.querySelector('${apply}')?.textContent==='Apply layout'`);
			assert.match(await b.evaluate<string>(bubbleSetting), /Show a speech bubble/);
			assert.equal(await b.evaluate(indentLabel), "Indent per level");
			await b.click("[data-tuning-cancel-layout]");
			await b.wait(`!document.querySelector('${apply}')`);
			await language(page, "fr");
			await b.click(mode);
			await b.click('[data-tuning-option="recent"] input');
			await b.click('[data-tuning-option="resources"] [data-tuning-shift="up"]');
			await b.evaluate(`document.querySelector('[data-tuning-organization]').scrollIntoView({block:'start'})`);
			await shot(page, "organization-preview");
			await b.click(apply);
			await b.wait(shown(grouped));
			await b.click("[data-me-close]");
			await b.wait(shown(`${group("projects")} ${item(project)}`));
			await b.wait(shown(`${group("spaces")} ${item(space)}`));
			await b.wait(shown(`${group("sessions")} ${item(session)}`));
			await b.wait(shown(`${group("resources")} ${item(thing)}`));
			assert.equal(await b.evaluate(shown(`${group("sessions")} ${item(thing)}`)), false);
			await b.click(fold(project));
			await b.wait(shown(item(nested)));
			const resources = group(`resources:${project}`);
			await b.click(`${resources} > button[aria-expanded="false"]`);
			await b.wait(shown(`${resources} ${item(child)}`));
			assert.ok((await b.box(resources)).y > (await b.box(item(nested))).y);
			assert.ok(
				(await b.box(`${resources} > button span`)).x > (await b.box(`${group("resources")} > button span`)).x,
			);
			await b.click(`${resources} > button`);
			await b.wait(`!document.querySelector('${item(child)}')`);
			await b.click(fold(space));
			await b.wait(shown(fold(sub)));
			await b.click(fold(sub));
			await b.click(`${group(`resources:${sub}`)} > button[aria-expanded="false"]`);
			await b.wait(shown(`${group(`resources:${sub}`)} ${item(nestedThing)}`));
			async function action(id: string, command: string) {
				const box = await b.box(item(id));
				await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 25, y: box.y + 12 });
				const more = `${item(id)} [data-coding-more]`;
				await b.settled(more);
				await b.click(more);
				const button = `[data-coding-action="${command}"]`;
				await b.wait(shown(button));
				await b.click(button);
				// The favorite can appear before Pi finishes closing the old row menu.
				await b.wait(`!document.querySelector('[data-coding-menu]')`);
			}
			await action(pin, "pi.coding.pin");
			await b.wait(shown(`[data-coding-pinned-item="${pin}"]`));
			await b.wait(`!document.querySelector('${item(pin)}')`);
			await action(project, "edikabe.tuning.add-favorite");
			await b.wait(shown(`${group("favorites")} [data-tuning-bookmark="${project}"]`));
			await action(thing, "edikabe.tuning.add-favorite");
			await b.wait(shown(`${group("favorites")} [data-tuning-bookmark="${thing}"]`));
			await b.click(`[data-coding-row="${session}"]`);
			await b.wait(shown(`${group("recent")} [data-tuning-bookmark="${session}"]`));
			await b.click(`${resources} > button`);
			await b.wait(shown(item(child)));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
			await b.settled(item(child));
			await b.wait(shown("[data-message]"));
			const headings = ["favorites", "recent", "sessions", "projects", "spaces", "resources"];
			const icon = `${group("favorites")} a > svg`;
			await checkHeadings(b, headings, icon);
			assert.equal(
				await b.evaluate(`getComputedStyle(document.querySelector('[data-coding-pinned-label]')).fontWeight`),
				"700",
			);
			await shot(page, "organization-mac");
			await b.size({ width: 820, height: 1180, phone: true });
			await b.wait(`matchMedia('(hover: none)').matches`);
			await b.settled(item(child));
			await checkHeadings(b, headings, icon);
			const resourceLabel = await b.box(`${item(nestedThing)} [data-coding-row-name]`);
			const resourceKind = await b.box(`${item(nestedThing)} [data-coding-thing-kind]`);
			assert.ok(resourceKind.x - resourceLabel.x - resourceLabel.width >= 12);
			await shot(page, "organization-tablet");
			await b.size(DESKTOP);
			await b.wait(`matchMedia('(hover: hover)').matches`);
			await b.wait(shown(`${resources} > button[aria-expanded="true"]`));
			await b.click(`${resources} > button`);
			await page.open("/?app=pi.coding.app");
			await b.wait(shown(`${resources} > button[aria-expanded="false"]`));
			await b.click(`${resources} > button`);
			await b.wait(shown(item(child)));
			await b.click('[data-coding-things-switch="content"]');
			await b.wait(shown('[data-coding-things-switch="all"]'));
			await b.wait(shown(item(child)));
			await b.click('[data-coding-things-switch="all"]');
			await b.wait(shown('[data-coding-things-switch="none"]'));
			await b.wait(`!document.querySelector('${group("resources")}')`);
			await page.open(ME);
			await go(page, "sidebar");
			const rowHeight = (await b.box(item(session))).height;
			await b.click('[data-tuning-layout="compact"]');
			await b.click('[data-tuning-option="recent"] input');
			await b.click(apply);
			await b.wait(shown(`${grouped}[data-compact]`));
			assert.ok((await b.box(item(session))).height < rowHeight);
			await b.wait(`!Object.keys(localStorage).some(k=>k.includes(':edikabe.tuning.recent'))`);
			await b.click('[data-tuning-mode="native"]');
			await b.click(apply);
			await b.wait(`!document.querySelector('${grouped}')`);
			await b.wait(shown(item(session)));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Group by type · tablet layout preserves hit targets, section options and local folds",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: { width: 820, height: 1180, phone: true } }, ctx);
		const b = page.browser;
		try {
			const folder = await makeProject(page, "Tuning");
			const document = await makeDocument(page, folder);
			await language(page, "fr");
			await page.open(ME);
			await go(page, "sidebar");
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click(mode);
			for (const option of ["compact", "counts", "hideEmpty", "foldResources", "remember"])
				await b.click(`[data-tuning-layout="${option}"]`);
			await b.click('[data-tuning-option="spaces"] input');
			await b.click(apply);
			await b.wait(shown(grouped));
			await b.click("[data-me-close]");
			await b.wait(shown(fold(folder)));
			await b.click(fold(folder));
			await b.wait(shown(item(document)));
			const sub = `${group(`resources:${folder}`)} > button`;
			for (const viewport of [
				{ width: 820, height: 1180 },
				{ width: 1180, height: 820 },
			]) {
				await b.size({ ...viewport, phone: true });
				await b.settled(sub);
				assert.equal(await b.evaluate(shown(group("spaces"))), false);
				assert.equal(await b.evaluate(shown(`${grouped} small`)), false);
				assert.ok(await b.evaluate(shown(group("sessions"))));
				assert.ok((await b.box(sub)).height >= 40);
				assert.ok((await b.box(`${sub} span`)).x > (await b.box(`${group("projects")} > button span`)).x);
				await shot(page, `organization-ipad-${viewport.width}`);
			}
			await b.click(sub);
			await b.wait(`!document.querySelector('${item(document)}')`);
			await page.open("/?app=pi.coding.app");
			await b.wait(shown(item(document)));
			await b.size(PHONE);
			await openDrawer(b);
			await b.wait(shown(sub));
			await checkHeadings(b, ["favorites", "sessions", "projects"], `${fold(folder)} > span:last-child`);
			assert.equal(await b.evaluate(shown("[data-tuning-archive-count]")), false);
			await b.click(sub);
			await b.wait(`!document.querySelector('${item(document)}')`);
			await b.click(sub);
			await b.wait(shown(item(document)));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
