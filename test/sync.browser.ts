import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import {
	BROWSER_SKIP,
	Browser,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	person,
} from "@earendil-works/pi-roam/v1/testing";
import { initial, profile } from "../src/sync/profile.ts";
import {
	expandSettings,
	go,
	language,
	ME,
	makeProject,
	plugins,
	ROOT,
	setIndent,
	shot,
	shown,
	signIn,
	sourceOnly,
} from "./page.ts";

const tablet = { width: 820, height: 1180, phone: true };
const start = '[data-sync-action="start"]';
const stop = '[data-sync-action="stop"]';
const confirm = "[data-sync-confirm]";
const on = '[data-tuning-status="on"]';
const off = '[data-tuning-status="off"]';
const marker = (theme: string, corners = "native") =>
	`!!document.querySelector('[data-tuning-appearance="${theme}"][data-corners="${corners}"]')`;
const local = `Object.entries(localStorage).filter(([k])=>k.includes(':edikabe.tuning.')).sort().map(([k,raw])=>{const {version,value}=JSON.parse(raw);return [k,version,value]})`;
async function read(page: OpenedPage, as = page.as) {
	const client = await page.server.client(as, ctx);
	return client.root(async (root) => {
		const mine = await root.get(MyPreferences, { key: profile.name });
		const { value } = await mine.current.watch(root);
		assert.equal(value.version, 1);
		return value.value;
	}, ctx);
}
test(
	"Sync: a blank tablet cannot seed a profile; confirmed desktop settings follow the same person only",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const mac = page.browser;
		const pad = await Browser.start();
		try {
			const folder = await makeProject(page, "Homelab");
			const guest = await person(page.server, { name: "Guest" }, ctx);
			await language(page, "fr");
			await signIn(page, pad, page.as, tablet);
			await pad.open(`${page.origin}${ME}/sync`);
			await pad.wait(shown(off));
			await pad.wait(shown(start));
			assert.ok(await pad.evaluate(`document.querySelector('${start}').disabled`));
			assert.equal(await read(page), null);
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await mac.wait(shown(off));
			await mac.click('[data-skin="midnight"]');
			await mac.click('[data-corner="soft"]');
			await go(page, "conversations");
			await mac.click('[data-width-option="wide"]');
			await go(page, "sidebar");
			await mac.click('button[data-tuning-color="mint"]');
			await mac.click('[data-tuning-icon="🛠️"]');
			await go(page, "assistant");
			await mac.click('[data-tuning-allow="links"]');
			await go(page, "sync");
			await mac.wait(shown(start));
			await mac.settled(start);
			await shot(page, "sync-start-fr");
			const prior = await mac.evaluate(local);
			await mac.click(start);
			await mac.click("[data-sync-cancel]");
			assert.equal(await read(page), null);
			await mac.click(start);
			await mac.wait(shown(confirm));
			await shot(page, "sync-confirm-fr");
			await mac.click(confirm);
			await mac.wait(shown(on));
			await pad.wait(shown(on));
			await pad.wait(marker("midnight", "soft"));
			await pad.wait(shown(stop));
			if (process.env.TUNING_SHOTS) await pad.screenshot(`${process.env.TUNING_SHOTS}/sync-ipad-fr.png`);
			assert.deepEqual(await read(page), {
				...initial,
				appearance: { ...initial.appearance, theme: "midnight", corners: "soft" },
				width: "wide",
				folders: [{ workspace: folder, color: "mint", symbol: "🛠️" }],
			});
			assert.equal(await read(page, guest), null);
			assert.deepEqual(await pad.evaluate(local), []);
			// A saved emoji in the DOM is not enough: Pi normally hides this lead on touch.
			await pad.click("[data-me-close]");
			const glyph = `[data-coding-fold="${folder}"] [data-tuning-color="mint"]`;
			await pad.wait(shown(`[data-coding-row="${folder}"]`));
			assert.ok(await pad.evaluate(shown(glyph)), "Synced emoji hidden on tablet");
			assert.equal(await pad.text(glyph), "🛠️");
			await pad.open(`${page.origin}${ME}/assistant`);
			await pad.wait(shown(on));
			await pad.wait(shown('[data-tuning-allow="links"][aria-checked="false"]'));
			await pad.open(`${page.origin}${ME}/appearance`);
			await expandSettings(pad);
			const padLocal = await pad.evaluate<[string, number, string[]][]>(local);
			assert.equal(padLocal.length, 1);
			assert.match(padLocal[0][0], /:edikabe\.tuning\.settings-groups:/);
			assert.deepEqual(padLocal[0].slice(1), [1, ["themes", "colors", "shape"]]);
			await pad.wait(shown(on));
			await pad.wait(shown('[data-skin="midnight"][aria-pressed="true"]'));
			await go(page, "appearance");
			await mac.click("[data-tuning-reset]");
			await mac.wait(shown("[data-tuning-confirm]"));
			// Two edits in the same event turn rely on the latest optimistic snapshot.
			await pad.evaluate(
				`document.querySelector('[data-skin="nord"]').click();document.querySelector('[data-corner="round"]').click();true`,
			);
			await mac.wait(marker("nord", "round"));
			await mac.wait(`!document.querySelector('[data-tuning-confirm]')`);
			await go(page, "sync");
			await mac.reload();
			await mac.wait(shown(on));
			await mac.wait(marker("nord", "round"));
			assert.deepEqual(await mac.evaluate(local), prior);
			await language(page, "en");
			await mac.wait(`document.querySelector('${on}').textContent.includes('Synced')`);
			await shot(page, "sync-on-en");
			await mac.click(stop);
			await mac.click(confirm);
			await mac.wait(shown(off));
			await mac.wait(marker("midnight", "soft"));
			await pad.wait(marker("native"));
			await pad.wait(shown(off));
			assert.equal(await read(page), null);
			assert.deepEqual(await mac.evaluate(local), prior);
			assert.deepEqual(await pad.evaluate(local), padLocal);
			assert.deepEqual(mac.errors, []);
			assert.deepEqual(pad.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await pad.close();
			await page.close(ctx);
		}
	},
);

test(
	"Sync: reset stays synced, never resurrects the local profile, and resets only this browser’s permissions",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const pad = await Browser.start();
		try {
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown(off));
			await b.click('[data-skin="midnight"]');
			await go(page, "assistant");
			await b.click('[data-tuning-allow="links"]');
			await go(page, "sidebar");
			await b.click("[data-tuning-setting]");
			await go(page, "sync");
			await b.click(start);
			await b.click(confirm);
			await b.wait(shown(on));
			await signIn(page, pad, page.as, tablet);
			await pad.open(`${page.origin}${ME}/assistant`);
			await pad.wait(shown(on));
			await pad.click('[data-tuning-allow="links"]');
			await go(page, "appearance");
			await b.click("[data-tuning-reset-look]");
			assert.match(await b.text("[data-tuning-panel]"), /all synced devices/);
			await b.click("[data-tuning-confirm]");
			await pad.wait(marker("native"));
			await b.wait(shown(on));
			assert.deepEqual(await read(page), { ...initial, sidebar: false });
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(shown(on));
			await b.reload();
			await b.wait(shown(on));
			await b.wait(marker("native"));
			assert.deepEqual(await read(page), initial);
			await go(page, "assistant");
			await b.wait(shown('[data-tuning-allow="links"][aria-checked="false"]'));
			await pad.reload();
			await pad.wait(shown(on));
			await pad.wait(shown('[data-tuning-allow="links"][aria-checked="true"]'));
			assert.deepEqual(await read(page), initial);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(pad.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await pad.close();
			await page.close(ctx);
		}
	},
);

test(
	"Sync: Pi refuses malformed values and incompatible writers without replacing the last good profile",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		try {
			const valid = { ...initial, showDock: false, shortcuts: [], showCommands: false, showColors: false };
			const client = await page.server.client(page.as, ctx);
			const write = (value: unknown, version = 1) =>
				client.root(
					async (root) => (await root.get(MyPreferences, { key: profile.name })).set({ version, value }, root),
					ctx,
				);
			await write(valid);
			await assert.rejects(write({ ...initial, width: "bad" }));
			await assert.rejects(write(null, 2));
			await assert.rejects(write({ ...initial, policy: { links: true } }));
			assert.deepEqual(await read(page), valid);
			await page.open(`${ME}/dock`);
			await page.browser.wait(shown(on));
			await page.browser.wait(shown('[data-tuning-commands][aria-checked="false"]'));
			assert.deepEqual(page.browser.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

const previous = process.env.TUNING_PREVIOUS;
if (previous && JSON.parse(readFileSync(join(previous, "plugin.json"), "utf8")).version === "0.7.0")
	test(
		"Sync: hot upgrade of two open v0.7 browsers waits for the customized desktop, including dock and local policy",
		{ skip: BROWSER_SKIP },
		async () => {
			const dir = await mkdtemp(join(tmpdir(), "tuning-upgrade-sync-"));
			try {
				await cp(previous, dir, { recursive: true, filter: sourceOnly });
				const page = await openPage(
					{ plugins: [dir], as: owner, viewport: DESKTOP, ownServer: "Hot upgrade two open pages only here" },
					ctx,
				);
				const mac = page.browser;
				const pad = await Browser.start();
				try {
					await language(page, "fr");
					await signIn(page, pad, page.as, tablet);
					await pad.open(`${page.origin}${ME}`);
					await pad.wait(marker("native"));
					await page.open(ME);
					await mac.wait(shown('[data-skin="midnight"]'));
					await mac.click('[data-skin="midnight"]');
					await go(page, "assistant");
					await mac.click('[data-tuning-allow="restore"]');
					await go(page, "dock");
					await mac.click("[data-tuning-show-dock]");
					await mac.click("[data-tuning-commands]");
					await mac.wait(shown('[data-tuning-commands][aria-checked="false"]'));
					const before = await mac.evaluate(local);
					await cp(ROOT, dir, { recursive: true });
					await page.server.apply(ctx);
					await pad.wait(shown(off));
					await pad.wait(marker("native"));
					assert.equal(await read(page), null);
					await mac.wait(shown(off));
					await mac.wait(marker("midnight"));
					await go(page, "sync");
					await mac.click(start);
					await mac.click(confirm);
					await mac.wait(shown(on));
					await pad.wait(marker("midnight"));
					await pad.wait(shown(on));
					assert.deepEqual(await read(page), {
						...initial,
						appearance: { ...initial.appearance, theme: "midnight" },
						showDock: false,
						showCommands: false,
					});
					await go(page, "assistant");
					await mac.wait(shown('[data-tuning-allow="restore"][aria-checked="true"]'));
					await pad.open(`${page.origin}${ME}/assistant`);
					await pad.wait(shown(on));
					await pad.wait(shown('[data-tuning-allow="restore"][aria-checked="false"]'));
					assert.deepEqual(await mac.evaluate(local), before);
					assert.deepEqual(await pad.evaluate(local), []);
					assert.deepEqual(mac.errors, []);
					assert.deepEqual(pad.errors, []);
					assert.deepEqual(page.server.errors, []);
				} finally {
					await pad.close();
					await page.close(ctx);
				}
			} finally {
				await rm(dir, { recursive: true, force: true });
			}
		},
	);

test(
	"Sync: a v1 profile without rail options stays intact until a personal choice follows both browsers",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const second = await Browser.start();
		try {
			const folder = await makeProject(page, "Games");
			const { alignSessions, showChevrons, organization, favorites, bookmarks, ...older } = initial;
			assert.equal(alignSessions, null);
			assert.equal(showChevrons, null);
			const previous = { ...older, width: "wide", folders: [{ workspace: folder, symbol: "🎮", color: "mint" }] };
			const client = await page.server.client(page.as, ctx);
			await client.root(
				async (root) =>
					(await root.get(MyPreferences, { key: profile.name })).set({ version: 1, value: previous }, root),
				ctx,
			);
			await page.open(`${ME}/sidebar`);
			await expandSettings(page.browser);
			await b.wait(shown(on));
			await signIn(page, second, page.as, tablet);
			await second.open(`${page.origin}${ME}/sidebar`);
			await expandSettings(second);
			await second.wait(shown(on));
			const arrows = "[data-tuning-chevrons]";
			const align = "[data-tuning-align]";
			for (const row of [arrows, align])
				for (const browser of [b, second]) await browser.wait(shown(`${row}[aria-checked="true"]`));
			assert.deepEqual(await read(page), previous);
			await b.click(arrows);
			await second.wait(shown(`${arrows}[aria-checked="false"]`));
			await second.wait(`!!document.querySelector('[data-tuning-align-sessions]')`);
			await second.click(align);
			for (const browser of [b, second])
				await browser.wait(`!document.querySelector('[data-tuning-align-sessions]')`);
			await b.wait(shown(`${align}[aria-checked="false"]`));
			assert.deepEqual(await read(page), {
				...previous,
				organization,
				favorites,
				bookmarks,
				alignSessions: false,
				showChevrons: false,
			});
			await b.reload();
			await b.wait(shown(on));
			await b.wait(shown(`${align}[aria-checked="false"]`));
			assert.equal(await b.text(`[data-coding-fold="${folder}"]`), "🎮");
			await b.click('[data-tuning-mode="grouped"]');
			await b.wait(shown("[data-tuning-group-preview]"));
			await setIndent(b, 11);
			await b.click('[data-tuning-layout="insetFolders"]');
			await b.click('[data-tuning-layout="foldResources"]');
			assert.equal(await second.evaluate(shown("[data-tuning-grouped]")), false);
			await b.click("[data-tuning-apply-layout]");
			const group = '[data-tuning-group="projects"]';
			for (const browser of [b, second]) {
				await browser.wait(shown(`${group} [data-coding-fold="${folder}"]`));
				await browser.wait(shown('[data-tuning-layout="foldResources"]:not(:checked)'));
				await browser.wait(
					`document.querySelector('[data-tuning-grouped]:not([data-inset-folders])')?.style.getPropertyValue('--tuning-indent')==='11px'`,
				);
			}
			await b.click("[data-me-close]");
			await b.click(`${group} > button`);
			await b.wait(shown(`${group} > button[aria-expanded="false"]`));
			assert.ok(await second.evaluate(shown(`${group} > button[aria-expanded="true"]`)));
			assert.deepEqual(await read(page), {
				...previous,
				organization: { ...organization, grouped: true, indent: 11, insetFolders: false, foldResources: false },
				favorites,
				bookmarks,
				alignSessions: false,
				showChevrons: false,
			});
			assert.deepEqual(b.errors, []);
			assert.deepEqual(second.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await second.close();
			await page.close(ctx);
		}
	},
);
