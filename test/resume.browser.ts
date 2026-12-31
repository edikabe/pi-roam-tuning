import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, until } from "@earendil-works/pi-roam/v1";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { ROOT_MAIN } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	Browser,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	PHONE,
	within,
} from "@earendil-works/pi-roam/v1/testing";
import { decodeProfile, profile } from "../src/sync/profile.ts";
import { expandSettings, go, ME, makeSession, plugins, shown, signIn } from "./page.ts";

const scroll = `document.querySelector('[data-transcript-scroller]')`;
const answer = '[data-transcript-answer="final"]';
const row = `document.querySelector('${answer}')?.closest('[data-row-key]')`;
const saved = `Object.entries(localStorage).filter(([k])=>k.endsWith(':edikabe.tuning.positions:')).flatMap(([,s])=>JSON.parse(s).value)`;
const fraction = `(()=>{ const r=${row}?.getBoundingClientRect();return r&&(${scroll}.getBoundingClientRect().top-r.top)/r.height })()`;
const at = (value: number) => `Math.abs(${fraction}-${value})<0.005 && !${scroll}.hasAttribute('data-restoring')`;
const end = `${scroll}.scrollHeight-${scroll}.clientHeight-${scroll}.scrollTop<=4`;

async function start(page: OpenedPage) {
	const b = page.browser;
	const reply = Array.from(
		{ length: 80 },
		(_, i) =>
			`Paragraph ${i + 1}. A very long message that wraps across multiple lines on the narrow screen of a phone.`,
	).join("\n\n");
	const session = await makeSession(page, [reply]);
	const path = `/at/w/${session}?app=pi.coding.app`;
	await page.open(ME);
	await go(page, "conversations");
	await b.wait(shown('[data-tuning-status="off"]'));
	await b.click("[data-tuning-reading-resume]");
	await b.click("[data-tuning-reading-apply]");
	await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
	await page.open(path);
	await b.wait(shown("[data-message]"));
	await b.type("[data-message]", "Private request");
	await b.click("[data-composer-send]:not(:disabled)");
	await b.wait(`document.querySelector('${answer}')?.textContent.includes('Paragraph 80.')`);
	await b.wait(end);
	await b.wait(`${row}?.dataset.scrollAnchor.startsWith('entry:') && ${scroll}.scrollHeight>3*${scroll}.clientHeight`);
	assert.equal(await b.evaluate(shown("[data-tuning-index-toggle]")), false);
	return { path, session };
}
async function move(b: Browser, value: number) {
	await b.evaluate(
		`(()=>{const s=${scroll};const r=${row}.getBoundingClientRect();s.dispatchEvent(new WheelEvent('wheel',{deltaY:-1,bubbles:true}));s.scrollBy({top:r.top-s.getBoundingClientRect().top+r.height*${value},behavior:'instant'})})()`,
	);
	await b.wait(at(value));
}
async function read(page: OpenedPage) {
	const client = await page.server.client(page.as, ctx);
	return client.root(async (root) => {
		const mine = await root.get(MyPreferences, { key: profile.name });
		return decodeProfile((await mine.current.watch(root)).value);
	}, ctx);
}
test(
	"Resume · native end, local progress, explicit links, return to the end and reset",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const { path, session } = await start(page);
			assert.deepEqual(await b.evaluate(saved), []);
			await move(b, 0.35);
			await b.wait(`Math.abs(${saved}[0]?.progress-3500)<5`);
			const before = await b.evaluate(saved);
			assert.equal(await read(page), null);
			const entry = await b.evaluate(
				`document.querySelector('[data-transcript-user]').closest('[data-row-key]').dataset.scrollAnchor.slice(6)`,
			);
			await page.open(`/at/w/${session}/-/~c/${ROOT_MAIN}/~entry/${entry}?app=pi.coding.app`);
			await b.wait(shown("[data-reveal-entry] [data-transcript-user]"));
			await b.wait(`${scroll}.scrollTop<10`);
			await page.open(path);
			await b.wait(at(0.35));
			assert.deepEqual(await b.evaluate(saved), before);
			assert.equal(await b.evaluate(shown("[data-reveal-entry]")), false);
			await b.click("[data-transcript-to-end][data-shown] button");
			await b.wait(end);
			await b.wait(`${saved}.length===0`);
			await page.open(path);
			await b.wait(shown(answer));
			await b.wait(end);
			await move(b, 0.51);
			await b.wait(`${saved}.length===1`);
			await page.open(`${ME}/conversations`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(`${saved}.length===0`);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
test(
	"Resume · sync adjusts to wrapping, leaves an open reader alone and never stores content",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const mac = page.browser;
		const phone = await Browser.start();
		try {
			const { path } = await start(page);
			await move(mac, 0.28);
			await mac.wait(`${saved}.length===1`);
			const local = await mac.evaluate(saved);
			await page.open(`${ME}/sync`);
			await mac.wait(shown('[data-sync-action="start"]'));
			await mac.click('[data-sync-action="start"]');
			await mac.click("[data-sync-confirm]");
			await mac.wait(shown('[data-tuning-status="on"]'));
			const first = await read(page);
			assert.deepEqual(first?.positions, local);
			assert.doesNotMatch(JSON.stringify(first), /Private request|Paragraph/);
			await page.open(path);
			await mac.wait(at(0.28));
			await signIn(page, phone, page.as, PHONE);
			await phone.open(`${page.origin}${path}`);
			await phone.wait(at(0.28));
			assert.ok((await phone.box(answer)).height > (await mac.box(answer)).height);
			await move(phone, 0.67);
			const client = await page.server.client(page.as, ctx);
			await client.root(async (root) => {
				const mine = await root.get(MyPreferences, { key: profile.name });
				await until(
					mine.current,
					(wire) => Math.abs((decodeProfile(wire)?.positions[0]?.progress ?? 0) - 6700) < 5,
					within("phone position", root),
				);
			}, ctx);
			assert.ok(Math.abs((await read(page))!.positions[0].progress - 6700) < 5);
			assert.ok(await mac.evaluate(at(0.28)));
			await mac.evaluate(`${scroll}.scrollBy(0,100)`);
			await page.open(path);
			await mac.wait(at(0.67));
			assert.deepEqual(await mac.evaluate(saved), local);
			assert.deepEqual(await phone.evaluate(saved), []);
			assert.deepEqual(mac.errors, []);
			assert.deepEqual(phone.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await phone.close();
			await page.close(ctx);
		}
	},
);
