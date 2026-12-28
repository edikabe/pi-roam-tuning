import assert from "node:assert/strict";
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
	PHONE,
	person,
} from "@earendil-works/pi-roam/v1/testing";
import { profile } from "../src/sync/profile.ts";
import { go, language, ME, makeSession, plugins, shot, shown, signIn } from "./page.ts";

const field = "[data-message]";
const enable = "[data-tuning-reading-marks]";
const title = "[data-tuning-index-toggle]";
const menu = "[data-tuning-index]";
const closed = `!document.querySelector('${menu}')`;
const q = '[data-tuning-mark="question"]';
const a = '[data-tuning-mark="answer"]';
const question = '[data-tuning-bookmark="question"]';
const answer = '[data-tuning-bookmark="answer"]';
const search = `${menu} input`;
const saved = `Object.entries(localStorage).filter(([k])=>k.endsWith(':edikabe.tuning.bookmarks:')).map(([,s])=>JSON.parse(s).value)`;
async function send(page: OpenedPage, text: string, expected: string) {
	const b = page.browser;
	await b.wait(shown(field));
	await b.type(field, text);
	await b.click("[data-composer-send]:not(:disabled)");
	await b.wait(
		`Array.from(document.querySelectorAll('[data-transcript-answer="final"]')).some(e=>e.textContent.includes(${JSON.stringify(expected)}))`,
	);
}
async function settings(page: OpenedPage) {
	const b = page.browser;
	await page.open(ME);
	await go(page, "conversations");
	await b.wait(shown('[data-tuning-status="off"]'));
	await b.click("[data-tuning-reading-index]");
	await b.wait(shown(enable));
}
async function apply(b: Browser) {
	await b.click(enable);
	await b.click("[data-tuning-reading-apply]");
	await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
}

test(
	"Bookmarks · preview, mark a question and an answer, fold, search, jump, reopen and remove",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const session = await makeSession(
				page,
				[
					"Je choisirais 48 stries pour un relief régulier.",
					"Prévois 126 mm de diamètre intérieur.",
					"Le PETG résiste mieux au soleil.",
				],
				"🪴 Cache-pot strié",
			);
			const path = `/at/w/${session}?app=pi.coding.app`;
			await language(page, "fr");
			await settings(page);
			await b.click(enable);
			await b.click(title);
			await b.wait(shown(question));
			await b.wait(shown(answer));
			assert.equal(await b.text(`${question} b`), "Question");
			assert.equal(await b.text(`${answer} b`), "Réponse");
			await b.click(answer);
			await b.wait(closed);
			await b.wait(shown("[data-tuning-reading-preview] [data-current]"));
			await b.click("[data-tuning-reading-cancel]");
			assert.deepEqual(await b.evaluate(saved), []);
			await b.click("[data-tuning-reading-index]");
			await apply(b);
			await page.open(path);
			await send(page, "Combien de stries pour mon cache-pot ?", "48 stries");
			await send(page, "Quel diamètre intérieur pour 12 cm ?", "126 mm");
			await send(page, "PLA ou PETG sur le balcon ?", "soleil");
			await b.wait(`document.querySelectorAll('${q}').length===3&&document.querySelectorAll('${a}').length===3`);
			await b.click(title);
			await b.wait(shown("[data-tuning-question]"));
			assert.equal(await b.evaluate(shown("[data-tuning-bookmarks]")), false);
			await b.escape();
			await b.wait(closed);
			await b.type(field, "Mon brouillon");
			for (const selector of [q, a]) {
				await b.click(selector);
				await b.wait(shown(`${selector}[aria-pressed=true]`));
			}
			await shot(page, "actions");
			await b.click(title);
			await b.wait(shown(question));
			await b.wait(shown(answer));
			assert.match(await b.text(question), /Combien/);
			assert.match(await b.text(answer), /48 stries/);
			await b.settled(menu);
			await shot(page, "sommaire");
			const fold = "[data-tuning-bookmarks] button[aria-expanded]";
			await b.click(fold);
			await b.wait(shown(`${fold}[aria-expanded=false]`));
			assert.equal(await b.evaluate(shown(answer)), false);
			await b.type(search, "REGULIER");
			await b.wait(shown(answer));
			await b.wait(`!document.querySelector('[data-tuning-question]')`);
			await b.enter();
			await b.wait(closed);
			await b.wait(
				`document.querySelector('[data-reveal-entry] [data-transcript-answer]')?.textContent.includes('48 stries')`,
			);
			assert.equal(
				await b.evaluate(
					`document.querySelector('${field}').value??document.querySelector('${field}').textContent`,
				),
				"Mon brouillon",
			);
			const list = await b.evaluate<{ id: number; kind: string }[][]>(saved);
			assert.deepEqual(
				list[0].map((v) => v.kind),
				["question", "answer"],
			);
			assert.deepEqual(Object.keys(list[0][0]).sort(), ["conversation", "id", "kind", "session"]);
			await b.reload();
			await b.wait(shown(title));
			await b.click(title);
			await b.wait(shown(answer));
			await language(page, "en");
			await b.wait(`document.querySelector('${answer} b')?.textContent==='Answer'`);
			await b.click(question);
			await b.wait(closed);
			await b.wait(
				`document.querySelector('[data-reveal-entry] [data-transcript-user]')?.textContent.includes('Combien')`,
			);
			await b.size(PHONE);
			await b.click(title);
			await b.wait(shown(answer));
			await b.settled(menu);
			await shot(page, "mobile");
			assert.ok(await b.evaluate(`document.querySelector('${menu}').getBoundingClientRect().right<=innerWidth+1`));
			await b.click(answer);
			await b.wait(closed);
			for (const selector of [a, q]) {
				await b.click(`${selector}[aria-pressed=true]`);
				await b.wait(`!document.querySelector('${selector}[aria-pressed=true]')`);
			}
			await b.click(title);
			await b.wait(shown("[data-tuning-question]"));
			assert.equal(await b.evaluate(shown("[data-tuning-bookmarks]")), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} catch (error) {
			await shot(page, "failure-marks");
			console.log(b.errors.slice(0, 1));
			throw error;
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Private references follow the same account on a tablet and never mix with another conversation or browser profile",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const mac = page.browser;
		const pad = await Browser.start();
		try {
			const session = await makeSession(page, ["A private reply."]);
			const other = await makeSession(page, undefined, "Unrelated");
			const path = `/at/w/${session}?app=pi.coding.app`;
			await settings(page);
			await apply(mac);
			await page.open(path);
			await send(page, "A private question.", "private reply");
			await mac.wait(shown(a));
			await mac.click(a);
			await mac.wait(shown(`${a}[aria-pressed=true]`));
			const prior = await mac.evaluate(saved);
			await page.open(`${ME}/sync`);
			await mac.wait(shown('[data-sync-action="start"]'));
			await mac.click('[data-sync-action="start"]');
			await mac.click("[data-sync-confirm]");
			await mac.wait(shown('[data-tuning-status="on"]'));
			const guest = await person(page.server, { name: "Guest" }, ctx);
			async function read(as = page.as) {
				const client = await page.server.client(as, ctx);
				return client.root(async (root) => {
					const mine = await root.get(MyPreferences, { key: profile.name });
					return (await mine.current.watch(root)).value.value;
				}, ctx);
			}
			assert.equal(await read(guest), null);
			const synced = await read();
			assert.doesNotMatch(JSON.stringify(synced), /private (question|reply)/);
			assert.match(JSON.stringify(synced), /"kind":"answer"/);
			await signIn(page, pad, page.as, { width: 820, height: 1180, phone: true });
			await pad.open(`${page.origin}${path}`);
			await pad.wait(shown(`${a}[aria-pressed=true]`));
			await pad.click(title);
			await pad.wait(shown(answer));
			assert.match(await pad.text(answer), /private reply/);
			await page.open(`/at/w/${other}?app=pi.coding.app`);
			await mac.wait(shown(title));
			await mac.click(title);
			await mac.wait(shown(`${menu} output`));
			assert.equal(await mac.evaluate(shown(answer)), false);
			await page.open(path);
			await mac.wait(shown(`${a}[aria-pressed=true]`));
			await mac.click(a);
			await pad.wait(`!document.querySelector('${answer}')`);
			await pad.wait(shown("[data-tuning-question]"));
			await pad.escape();
			await pad.wait(closed);
			await pad.wait(shown(`${q}[aria-disabled=false]`));
			await pad.click(q);
			await mac.wait(shown(`${q}[aria-pressed=true]`));
			assert.deepEqual(await mac.evaluate(saved), prior);
			assert.deepEqual(await pad.evaluate(saved), []);
			assert.deepEqual(mac.errors, []);
			assert.deepEqual(pad.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await pad.close();
			await page.close(ctx);
		}
	},
);
