import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { test } from "node:test";
import {
	BACKGROUND_CONTEXT as ctx,
	sessionOf,
	until,
	uuidv7,
	Workspace,
	type WorkspaceId,
	withTicks,
} from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { AgentConversation, ReadAt, ROOT_MAIN, SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	type Browser,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	PHONE,
	within,
} from "@earendil-works/pi-roam/v1/testing";
import {
	commandMenu,
	expandSettings,
	go,
	language,
	ME,
	makeProject,
	makeSession,
	openDrawer,
	plugins,
	rightClick,
	select,
	shot,
	shown,
} from "./page.ts";

const archive = "[data-coding-archive-fold]";
const badge = `${archive} > [data-tuning-archive-count]`;
const heading = '[data-tuning-group="sessions"] > button';
const tablet = { width: 820, height: 1180, phone: true };
// Compare the text itself: the label's box also contains the leading emoji column.
async function glyph(b: Browser, selector: string, part: string) {
	return b.evaluate<number>(
		`(()=>{const n=document.querySelector('${selector}').firstChild;const i=n.data.indexOf('${part}');const r=new Range();r.setStart(n,i);r.setEnd(n,i+1);return r.getBoundingClientRect().x;})()`,
	);
}
async function sameHeading(b: Browser, selector: string) {
	const info = (sel: string) =>
		b.evaluate(
			`(()=>{const n=document.querySelector('${sel}');const style=getComputedStyle(n);return [n.getBoundingClientRect().x,style.fontFamily,style.fontSize,style.fontWeight]})()`,
		);
	assert.deepEqual(await info(selector), await info(`${heading} [data-coding-group-name]`), selector);
}
async function apply(page: OpenedPage, recent = true) {
	const b = page.browser;
	await page.open(ME);
	await go(page, "typography");
	await b.wait(shown('[data-tuning-status="off"]'));
	await select(page, '[data-tuning-font="rail"]', "mono");
	await go(page, "sidebar");
	await b.click('[data-tuning-mode="grouped"]');
	if (recent) await b.click('[data-tuning-option="recent"] input');
	await b.click("[data-tuning-apply-layout]");
	await b.wait(shown(heading));
	await b.click("[data-me-close]");
}
const rootOf = (page: OpenedPage) =>
	page.server.host.root(async (host) => (await host.get(Things, {})).pi({}, host), ctx);

test(
	"Archive uses the section grid and keeps native archive actions and project icons",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const root = await rootOf(page);
			const project = await makeProject(page, "Dossier");
			const { live, emoji, plain } = await page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				const make = async (name: string) =>
					(
						await makeWorkspace(
							things,
							SessionWorkspace,
							{ workspace: root, name, by: { kind: "person", person: page.as.person }, input: {} },
							host,
						)
					).workspace;
				return { live: await make("🎛️ Tuning"), emoji: await make("💬 Suivi"), plain: await make("Lecture") };
			}, ctx);
			const client = await page.server.client(page.as, ctx);
			await client.root(async (host) => {
				const parent = await host.get(Workspace, { workspace: root });
				for (const workspace of [project, plain, emoji])
					await withTicks(parent, "move")!.archiveWorkspace({ workspace, archived: true }, host);
			}, ctx);
			await language(page, "fr");
			await apply(page);
			const archived = (id: string) => `[data-coding-archived-row="${id}"] [data-coding-archived-name]`;
			const liveLabel = `[data-coding-row="${live}"] [data-coding-row-name]`;
			await b.click(`[data-coding-row="${live}"]`);
			await b.wait(shown("[data-tuning-bookmark-session]"));
			await b.wait(shown(archive));
			await b.wait(shown(badge));
			assert.equal(await b.text(badge), "3");
			assert.equal(await b.evaluate(shown(archived(emoji))), false);
			// The native section may leave and return while Places stays mounted.
			await b.evaluate(`(()=>{
				const section=document.querySelector('${archive}').closest('[data-coding-section]');
				const marker=document.createComment('archive');
				section.replaceWith(marker);
				window.reattachArchive=()=>marker.replaceWith(section);
				window.hasArchiveBadge=()=>!!section.querySelector('${badge}');
			})()`);
			await b.wait("!window.hasArchiveBadge()");
			await b.evaluate("window.reattachArchive(); delete window.reattachArchive; delete window.hasArchiveBadge");
			await b.wait(shown(badge));
			assert.equal(await b.text(badge), "3");
			await b.click(archive);
			await b.wait(shown(archived(emoji)));
			await b.wait(shown(archived(project)));
			for (const viewport of [DESKTOP, tablet, PHONE]) {
				await b.size(viewport);
				if (viewport === PHONE) await openDrawer(b);
				await b.wait(shown(archived(emoji)));
				await b.evaluate(
					`Promise.all(document.querySelector('${archive}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
				);
				await shot(page, `archive-${viewport.width}`);
				await sameHeading(b, "[data-coding-archive-name]");
				assert.equal(await b.text(badge), "3");
				assert.equal((await b.box(badge)).x, (await b.box(`${heading} small`)).x);
				assert.equal((await b.box(archive)).height, (await b.box(heading)).height);
				assert.equal(
					(await b.box(`${archive} span:last-of-type > span svg`)).x,
					(await b.box(`${heading} > svg`)).x,
				);
				const x = await glyph(b, liveLabel, "Tuning");
				for (const [selector, part] of [
					[archived(plain), "Lecture"],
					[archived(emoji), "Suivi"],
					[archived(project), "Dossier"],
					["[data-tuning-bookmark-session] [data-coding-row-name]", "Tuning"],
				]) {
					assert.equal(await glyph(b, selector, part), x, selector);
				}
				assert.equal(
					await b.evaluate(
						`document.querySelector('${archived(project)}').hasAttribute('data-tuning-session-label')`,
					),
					false,
				);
				assert.ok(await b.evaluate(shown(`[data-coding-restore-line="${emoji}"]`)));
				assert.equal(await b.evaluate(bubbleOf(archived(plain))), true);
				assert.equal(await b.evaluate(bubbleOf(archived(project))), false);
			}
			await b.click(archive);
			await b.wait(`!document.querySelector('[data-coding-archived-row]')`);
			await client.root(async (host) => {
				const parent = await host.get(Workspace, { workspace: root });
				await withTicks(parent, "move")!.archiveWorkspace({ workspace: emoji, archived: false }, host);
			}, ctx);
			await b.wait(`document.querySelector('${badge}')?.textContent==='2'`);
			assert.equal(await b.evaluate(shown(archived(plain))), false);
			await b.size(DESKTOP);
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-mode="native"]'));
			for (const expected of [false, true]) {
				await b.click('[data-tuning-layout="counts"]');
				await b.click("[data-tuning-apply-layout]");
				await b.wait(`!!document.querySelector('${badge}')===${expected}`);
				await sameHeading(b, "[data-coding-archive-name]");
			}
			await b.click('[data-tuning-mode="native"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(`!document.querySelector('[data-tuning-grouped]')`);
			assert.ok(await b.evaluate(shown(`${archive} > span:first-child svg`)));
			assert.equal(await b.evaluate(shown(badge)), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

async function answer(page: OpenedPage, id: WorkspaceId) {
	const client = await page.server.client(page.as, ctx);
	await client.root(async (host) => {
		const feed = await host.get(AgentConversation, { session: sessionOf(id), conversation: ROOT_MAIN });
		await withTicks(feed, "send")!.submit({ parts: ["Test"], whenBusy: "steer", requestId: uuidv7() }, host);
	}, ctx);
}
const pulse = process.env.TUNING_PULSE;
if (pulse)
	test(
		"Pulse headings, counts and session shortcuts use the grouped columns, not a second indent",
		{ skip: BROWSER_SKIP },
		async () => {
			const page = await openPage({ plugins: [...plugins, pulse], as: owner, viewport: DESKTOP }, ctx);
			const b = page.browser;
			try {
				const root = await rootOf(page);
				const id = await makeSession(page, ["First", "Second"], "🌌 Thème sur mesure");
				const project = await makeProject(page, "Pi Roam Plugins", true);
				const previous = await page.server.host.root(async (host) => {
					const things = await host.get(Things, {});
					return (
						await makeWorkspace(
							things,
							SessionWorkspace,
							{
								workspace: root,
								name: "💬 Suivi des sessions",
								by: { kind: "person", person: page.as.person },
								input: {},
							},
							host,
						)
					).workspace;
				}, ctx);
				await language(page, "en");
				await page.open(`/at/w/${id}?app=pi.coding.app`);
				await b.wait(shown("[data-message]"));
				await answer(page, id);
				const client = await page.server.client(page.as, ctx);
				await client.root(async (host) => {
					const parent = await host.get(Workspace, { workspace: root });
					const live = await host.get(Workspace, { workspace: id });
					await withTicks(live, "share")!.setPrivate({ private: true }, host);
					await withTicks(parent, "move")!.archiveWorkspace({ workspace: previous, archived: true }, host);
					await until(
						parent.children,
						({ rows }) => {
							const presence = rows.find((row) => row.workspace === id)?.presence;
							if (presence?.kind !== "present") return false;
							const read = presence.marks[ReadAt.name],
								time = presence.summary?.answeredAt;
							return typeof read === "number" && typeof time === "number" && read >= time;
						},
						within("first answer read", host),
					);
				}, ctx);
				await apply(page);
				await answer(page, id);
				const entry = `[data-pulse-row="${id}"] [data-coding-row-name]`;
				// The same conversation is briefly under Working before Unread becomes interactive.
				await b.wait(shown(`[data-pulse="unread"] ${entry}`));
				await rightClick(b, '[data-pulse="unread"] [data-pulse-label]');
				await b.click('[data-tuning-action="edikabe.tuning.collapse-branch"]');
				await b.wait(`!document.querySelector('${entry}')`);
				await rightClick(b, '[data-pulse="unread"] button[aria-expanded=false]');
				await b.click('[data-tuning-action="edikabe.tuning.expand-branch"]');
				await b.wait(shown(entry));
				await b.click(archive);
				await b.wait(shown("[data-coding-archived-name]"));
				await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 600, y: 450 });
				for (const viewport of [DESKTOP, tablet, PHONE]) {
					await b.size(viewport);
					if (viewport === PHONE) await openDrawer(b);
					await b.settled(entry);
					await b.evaluate(
						`Promise.all(document.querySelector('${archive}').getAnimations({subtree:true}).map(a=>a.finished)).then(()=>true)`,
					);
					const folder = '[data-tuning-group="projects"] [data-coding-fold]';
					const arrow = await b.box(`${folder} > span:last-child`);
					assert.equal(arrow.x, (await b.box(`${heading} [data-coding-group-name]`)).x);
					assert.equal((await b.box(`${folder} [data-tuning-color]`)).x, arrow.x + arrow.width);
					// With an unread mark instead of a time the lock stays in its own column.
					const original = `[data-coding-item="${id}"]`;
					assert.equal((await b.box(`${original} ${accessOf(id)}`)).x, (await b.box(accessOf(project))).x);
					const mark = await b.box(`${original} [data-session-mark]`);
					assert.ok(mark.width > 0, "The tree mark stays visible");
					// Compact Pulse hides redundant shortcut marks. Older versions show them on the same axis.
					const shortcut = `[data-pulse-row="${id}"] [data-coding-status]`;
					if (await b.evaluate(shown(shortcut))) {
						assert.equal(mark.x, (await b.box(`${shortcut} [data-session-mark]`)).x);
					}
					const total = await b.box(`${heading} small`);
					assert.ok(
						Math.abs(total.x + total.width / 2 - mark.x - mark.width / 2) < 1,
						`Header and status centers at ${viewport.width}px`,
					);
					await shot(page, `pulse-${viewport.width}`);
					for (const status of ["working", "unread", "failed"]) {
						const label = `[data-pulse="${status}"] [data-pulse-label]`;
						await sameHeading(b, label);
						assert.equal((await b.box(`[data-pulse="${status}"] button`)).height, (await b.box(heading)).height);
						assert.equal(
							(await b.box(`[data-pulse="${status}"] button > span:first-child svg`)).x,
							(await b.box(`${heading} > svg`)).x,
						);
						assert.equal((await b.box(`${label} + span`)).x, (await b.box(`${heading} small`)).x);
					}
					assert.equal(
						await glyph(b, entry, "Thème"),
						await glyph(b, `${heading} + [data-coding-item] [data-coding-row-name]`, "Thème"),
					);
				}
				await b.click('[data-pulse="unread"] button[aria-expanded=true]');
				await b.wait(`!document.querySelector('${entry}')`);
				await b.click('[data-pulse="unread"] button[aria-expanded=false]');
				await b.wait(shown(entry));
				// Pi remounts the rail when leaving the phone layout. Wait for the new
				// command handler, not a row still visible inside the outgoing drawer.
				await b.size(tablet);
				await b.settled(`[data-coding-app="desktop"] [data-pulse="unread"] ${entry}`);
				await commandMenu(page, "Collapse all");
				await b.click('[data-command-row="Collapse all in the sidebar"]');
				await b.wait(shown('[data-pulse="unread"] button[aria-expanded=false]'));
				await b.wait(shown(`${archive}[aria-expanded=false]`));
				await b.wait(shown(`${heading}[aria-expanded=false]`));
				assert.equal(await b.evaluate(shown(entry)), false);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		},
	);

const labelOf = (id: string) => `[data-coding-row="${id}"] [data-coding-row-name]`;
const endOf = (id: string) => `[data-coding-row="${id}"] + span`;
const accessOf = (id: string) => `${endOf(id)} [data-coding-access="private"]`;
const timeOf = (id: string) => `${endOf(id)} [data-coding-session-time]`;
const bubbleOf = (selector: string) =>
	`getComputedStyle(document.querySelector('${selector}'),'::before').maskImage !== 'none'`;

test(
	"Grouped columns · locks, timestamps, menus, disclosure padding, badges and optional bubbles",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const root = await rootOf(page);
			const { folder, open, first, second, child, plain } = await page.server.host.root(async (host) => {
				const things = await host.get(Things, {});
				const by = { kind: "person", person: page.as.person } as const;
				const project = async (name: string, locked = false) =>
					(
						await makeWorkspace(
							things,
							Project,
							{ workspace: root, by, name, input: { folder: tmpdir(), private: locked } },
							host,
						)
					).workspace;
				const session = async (name: string, workspace = root, locked = true) =>
					(
						await makeWorkspace(
							things,
							SessionWorkspace,
							{ workspace, by, name, input: { shared: !locked } },
							host,
						)
					).workspace;
				const folder = await project("3D Models", true);
				const open = await project("Builds divers");
				for (const name of ["Design", "Domotique", "Games", "Idées", "Notes", "Ops", "Photo", "Studio"])
					await project(name);
				const first = await session("🎛️ Tuning — barre latérale");
				const second = await session("🔭 Un titre volontairement trop long pour la largeur de la barre latérale");
				const plain = await session("Catalogue", root, false);
				await session("⌚ Cadrans", open, false);
				const child = await session("Tableau blanc — Dessin de la maison", open);
				await session("Widget iOS", open, false);
				return { folder, open, first, second, child, plain };
			}, ctx);
			await language(page, "en");
			await apply(page, false);
			const fold = (id: string) => `[data-coding-fold="${id}"]`;
			await b.click(`[data-coding-row="${folder}"]`);
			await b.wait(shown(`[data-coding-row="${folder}"][data-active]`));
			await b.wait(shown(`${fold(folder)}[aria-expanded="true"]`));
			await b.click(fold(folder));
			await b.wait(shown(`${fold(folder)}[aria-expanded="false"]`));
			await b.click(fold(open));
			await b.wait(shown(accessOf(child)));
			await b.drag("[data-coding-splitter]", 378, 220);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 650, y: 630 });
			const locks = async () => {
				const reference = (await b.box(accessOf(folder))).x;
				for (const id of [first, second, child]) assert.equal((await b.box(accessOf(id))).x, reference, id);
			};
			const group = '[data-tuning-group="projects"] > button';
			for (const viewport of [DESKTOP, tablet, PHONE]) {
				await b.size(viewport);
				if (viewport === PHONE) await openDrawer(b);
				await b.wait(shown(accessOf(child)));
				// Vary the rendered clock strings in the isolated test page instead of waiting for a minute boundary.
				for (const [id, value] of [
					[first, "6m"],
					[second, "17m"],
					[child, "21h"],
					[plain, "1d"],
				])
					await b.evaluate(`document.querySelector('${timeOf(id)}').firstChild.data='${value}'`);
				await b.settled(fold(folder));
				await shot(page, `columns-${viewport.width}`);
				await locks();
				const button = await b.box(group);
				const chevron = await b.box(`${fold(folder)} > span:last-child`);
				const menu = await b.box(`${endOf(folder)} [data-coding-more]`);
				assert.ok(chevron.x - button.x >= 8);
				assert.equal(chevron.x, (await b.box(`${group} > [data-coding-group-name]`)).x);
				assert.equal(chevron.x, await glyph(b, labelOf(first), "🎛"));
				assert.equal(menu.x, (await b.box(`${endOf(first)} [data-coding-more]`)).x);
				const short = await b.box(`${heading} small`),
					long = await b.box(`${group} small`);
				assert.equal(await b.text(`${heading} small`), "3");
				assert.equal(await b.text(`${group} small`), "10");
				assert.deepEqual([short.x, short.width], [long.x, long.width]);
				const clipped = await b.box(labelOf(second));
				assert.ok((await b.box(accessOf(second))).x - clipped.x - clipped.width >= 12);
				assert.equal(await glyph(b, labelOf(first), "Tuning"), await glyph(b, labelOf(plain), "Catalogue"));
				assert.equal(await b.evaluate(bubbleOf(labelOf(plain))), true);
				assert.equal(await b.evaluate(bubbleOf(labelOf(child))), true);
				assert.equal(await b.evaluate(bubbleOf(labelOf(first))), false);
				assert.equal(await b.evaluate(bubbleOf(labelOf(folder))), false);
			}
			await b.size(DESKTOP);
			await language(page, "fr");
			await b.wait(`document.querySelector('${timeOf(first)}')?.textContent.includes('instant')`);
			await b.wait(
				`parseFloat(document.querySelector('[data-coding-browse]').style.getPropertyValue('--tuning-clock')) >= document.querySelector('${timeOf(first)}').getBoundingClientRect().width`,
			);
			await locks();
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 650, y: 630 });
			await b.settled(fold(folder));
			await shot(page, "columns-fr");
			// With Pi's hover menu covering the time, the lock must not move.
			const line = await b.box(labelOf(first));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: line.x + 12, y: line.y + 5 });
			await b.settled(`${endOf(first)} [data-coding-more]`);
			await locks();
			await b.click("[data-tuning-manage]");
			await go(page, "sidebar");
			await b.wait(shown('[data-tuning-layout="bubbles"]'));
			const sample = "[data-tuning-group-preview] i";
			const preview = `getComputedStyle(document.querySelector('${sample}')).maskImage !== 'none'`;
			assert.equal(await b.evaluate(preview), true);
			await b.click('[data-tuning-layout="bubbles"]');
			assert.equal(await b.evaluate(preview), false);
			assert.equal(await b.evaluate(bubbleOf(labelOf(plain))), true);
			await b.click("[data-tuning-apply-layout]");
			await b.wait(`!(${bubbleOf(labelOf(plain))})`);
			assert.equal(await glyph(b, labelOf(first), "Tuning"), await glyph(b, labelOf(plain), "Catalogue"));
			assert.equal(await b.text(labelOf(plain)), "Catalogue");
			await b.click('[data-tuning-mode="native"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(`!document.querySelector('[data-tuning-grouped]')`);
			assert.equal(
				await b.evaluate(`document.querySelector('[data-coding-browse]').style.getPropertyValue('--tuning-clock')`),
				"",
			);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
