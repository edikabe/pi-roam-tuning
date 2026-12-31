import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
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
import {
	expandSettings,
	go,
	language,
	ME,
	makeDocument,
	makeProject,
	offer,
	plugins,
	scheme,
	shot,
	shown,
	signIn,
} from "./page.ts";

const card = "[data-tuning-review]";
const preview = "[data-tuning-try]";
const apply = "[data-tuning-apply]";
const undo = "[data-tuning-undo]";
const reject = "[data-tuning-reject]";
const marker = (theme: string, corners = "native") =>
	`!!document.querySelector('[data-tuning-appearance="${theme}"][data-corners="${corners}"]')`;
const saved = `Object.entries(localStorage).filter(([key])=>key.includes(':edikabe.tuning.')).sort()`;
test(
	"Assistant: a real tool card previews only checked changes without storage, applies and undoes locally",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await b.call("Emulation.setDeviceMetricsOverride", {
				width: DESKTOP.width,
				height: DESKTOP.height,
				deviceScaleFactor: 2,
				mobile: false,
			});
			const folder = await makeProject(page, "Homelab");
			const glyph = `[data-coding-fold="${folder}"] [data-tuning-color="iris"]`;
			const code = `const colors=await tools.edikabe__tuning__tools__list_colors({query:'violet'}); const icons=await tools.edikabe__tuning__tools__list_icons({group:'tinted',query:'réseau'}); const themes=await tools.edikabe__tuning__tools__list_themes({});return await tools.edikabe__tuning__tools__propose({theme:themes.themes.find(t=>t.fr==='Lagon').id,corners:'round',width:'wide',folders:[{workspace:'${folder}',symbol:icons.icons.find(t=>t.id==='line-lan').id,color:colors.colors[0].id}]})`;
			await language(page, "fr");
			await offer(page, code);
			await b.wait(shown(apply));
			assert.match(await b.text(card), /Homelab/);
			assert.match(await b.text(card), /Appliquer \(4\)/);
			await b.wait(marker("native"));
			const original = await b.evaluate(saved);
			await b.click('[data-tuning-change="corners"]');
			await b.click(preview);
			await b.wait(marker("lagoon"));
			await b.wait(shown(glyph));
			await b.wait(`!!document.querySelector('[data-tuning-width="wide"]')`);
			await b.settled(apply);
			await b.evaluate("document.fonts.ready.then(()=>true)");
			await shot(page, "agent");
			await language(page, "en");
			await b.wait(`document.querySelector('${apply}').textContent==='Apply (3)'`);
			await scheme(page, "light");
			await b.settled(apply);
			await shot(page, "agent-light");
			assert.deepEqual(await b.evaluate(saved), original);
			await b.click('[data-tuning-change="width"]');
			await b.wait(`!document.querySelector('[data-tuning-width]')`);
			await b.wait(`document.querySelector('${apply}').textContent==='Apply (2)'`);
			await b.click(preview);
			await b.wait(marker("native"));
			assert.equal(await b.evaluate(shown(glyph)), false);
			assert.deepEqual(await b.evaluate(saved), original);
			await b.click(preview);
			await b.click(apply);
			await b.wait(shown(undo));
			await b.wait(marker("lagoon"));
			await b.wait(shown(glyph));
			assert.notDeepEqual(await b.evaluate(saved), original);
			await b.click(undo);
			await b.wait(marker("native"));
			assert.equal(await b.evaluate(shown(glyph)), false);
			await b.reload();
			await b.wait(shown(preview));
			await b.click(preview);
			await b.wait(marker("lagoon", "round"));
			await b.reload();
			await b.wait(shown(preview));
			await b.wait(marker("native"));
			await b.click(preview);
			await b.click(reject);
			await b.wait(marker("native"));
			assert.equal(await b.evaluate(shown(apply)), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
test(
	"Assistant: local opt-outs, unavailable targets, phone layout and explicit application across reload",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: PHONE }, ctx);
		const b = page.browser;
		try {
			await language(page, "fr");
			await page.open(ME);
			await go(page, "assistant");
			await b.click('[data-tuning-allow="style"]');
			await b.click('[data-tuning-allow="links"]');
			await b.wait(shown('[data-tuning-allow="links"][aria-checked="true"]'));
			await offer(
				page,
				`return await tools.edikabe__tuning__tools__propose({theme:'coffee',showCommands:false,shortcuts:[{type:'app',id:'missing.not.app'}],distinguish:true})`,
			);
			await b.wait(shown(apply));
			assert.match(await b.text(card), /Appliquer \(2\)/);
			assert.equal(await b.evaluate(shown('[data-tuning-change="theme"]')), false);
			assert.equal(await b.evaluate(shown('[data-tuning-change="shortcuts"]')), false);
			await b.settled(apply);
			await shot(page, "agent-phone");
			assert.ok(
				await b.evaluate(
					`document.querySelector('${card}').scrollWidth<=document.querySelector('${card}').clientWidth`,
				),
			);
			await b.click('[data-tuning-change="showCommands"]');
			await b.click('[data-tuning-change="distinguish"]');
			assert.ok(
				await b.evaluate(
					`document.querySelector('${apply}').disabled&&document.querySelector('${preview}').disabled`,
				),
			);
			await b.click('[data-tuning-change="distinguish"]');
			await b.click(apply);
			await b.wait(shown(undo));
			await b.reload();
			await b.wait(`!!document.querySelector('[data-tuning-appearance="native"][data-distinguish]')`);
			await b.wait(shown(apply));
			assert.match(await b.text(card), /Appliquer \(1\)/);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

// Use keyboard activation on stacked cards: Pi can scroll a focused row while its neighbour changes height.
async function activate(page: OpenedPage, selector: string) {
	const b = page.browser;
	await b.wait(shown(`${selector}:not(:disabled)`));
	await b.evaluate(`document.querySelector('${selector}').focus()`);
	await b.wait(`document.activeElement.matches('${selector}')`);
	await b.enter();
}
test(
	"Assistant: only one live preview, and a later theme change prevents undo from overwriting it",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const first = `${card}:has([data-tuning-change="corners"])`;
		const second = `${card}:has([data-tuning-change="chatFont"])`;
		try {
			await language(page, "en");
			await offer(
				page,
				`await tools.edikabe__tuning__tools__propose({theme:'lavender',corners:'round'});return await tools.edikabe__tuning__tools__propose({theme:'midnight',chatFont:'serif'})`,
			);
			await b.wait(shown(`${second} ${apply}`));
			await activate(page, `${first} ${preview}`);
			await b.wait(marker("lavender", "round"));
			assert.ok(
				await b.evaluate(
					`document.querySelector('${second} ${preview}').disabled&&document.querySelector('${second} ${apply}').disabled`,
				),
			);
			await activate(page, `${first} ${apply}`);
			await b.wait(shown(undo));
			await activate(page, `${second} ${apply}`);
			await b.wait(marker("midnight", "round"));
			await b.wait(`document.querySelectorAll('${undo}').length===2`);
			await activate(page, undo);
			await b.wait(`document.body.textContent.includes('Undo is no longer available')`);
			assert.ok(await b.evaluate(marker("midnight", "round")));
			await activate(page, undo);
			await b.wait(marker("lavender", "round"));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Assistant: reset is opt-in and a partial reset leaves the unchecked preference alone",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-skin="midnight"]'));
			await b.click('[data-skin="midnight"]');
			await b.click('[data-corner="square"]');
			const { path } = await offer(page, `return await tools.edikabe__tuning__tools__propose({reset:'appearance'})`);
			assert.equal(await b.evaluate(shown(apply)), false);
			assert.match(await b.text(card), /disabled/);
			await page.open(ME);
			await go(page, "assistant");
			await b.click('[data-tuning-allow="restore"]');
			await b.wait(shown('[data-tuning-allow="restore"][aria-checked="true"]'));
			await page.open(path);
			await b.wait(shown(apply));
			await b.click('[data-tuning-change="corners"]');
			await b.click(preview);
			await b.wait(marker("native", "square"));
			await b.click(apply);
			await b.wait(shown(undo));
			await b.reload();
			await b.wait(marker("native", "square"));
			await b.wait(shown(apply));
			assert.match(await b.text(apply), /Apply \(1\)/);
			await page.open(ME);
			await go(page, "assistant");
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(shown('[data-tuning-allow="restore"][aria-checked="false"]'));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Assistant: only a local, opt-in preview can replace dock shortcuts with a visible resource",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const doc = await makeDocument(page, await makeProject(page, "Work"));
			await language(page, "en");
			await page.open(ME);
			await go(page, "assistant");
			await b.wait(shown('[data-tuning-allow="links"][aria-checked="false"]'));
			await shot(page, "permissions-en");
			await language(page, "fr");
			await b.wait(
				`document.querySelector('[data-tuning-section="assistant"]').textContent.includes('Propositions autorisées')`,
			);
			await b.settled('[data-tuning-allow="links"]');
			await shot(page, "permissions-fr");
			await b.click('[data-tuning-allow="links"]');
			await b.wait(shown('[data-tuning-allow="links"][aria-checked="true"]'));
			await offer(
				page,
				`return await tools.edikabe__tuning__tools__propose({shortcuts:[{type:'thing',id:'${doc}'}]})`,
			);
			assert.match(await b.text(card), /Roadmap/);
			const link = `[data-tuning-link="${doc}"]`;
			const prior = await b.evaluate(saved);
			await b.click(preview);
			await b.wait(shown(link));
			assert.deepEqual(await b.evaluate(saved), prior);
			await b.click(apply);
			await b.wait(shown(undo));
			await b.wait(shown(link));
			assert.ok(!JSON.stringify(await b.evaluate(saved)).includes("Roadmap"));
			await b.click(undo);
			await b.wait(shown('[data-tuning-link="pi.chrome.plugins"]'));
			assert.equal(await b.evaluate(shown(link)), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Assistant: two readers share a tool call, not their before values, decisions, or project access",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const guest = await Browser.start();
		try {
			const folder = await makeProject(page, "Private folder");
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.click('[data-skin="midnight"]');
			await b.wait(marker("midnight"));
			await go(page, "sync");
			await b.click('[data-sync-action="start"]');
			await b.click("[data-sync-confirm]");
			await b.wait(shown('[data-tuning-status="on"]'));
			const { id, path } = await offer(
				page,
				`const result=await tools.edikabe__tuning__tools__propose({theme:'neon',corners:'round',sidebar:false,folders:[{workspace:'${folder}',symbol:'⭐'}]});if(JSON.stringify(result)==='{"status":"proposed"}') return await tools.edikabe__tuning__tools__propose({accent:'rose'});`,
			);
			await b.wait(`document.querySelectorAll('${card}').length===2`);
			await b.wait(shown("[data-tuning-sync-notice]"));
			assert.match(await b.text(card), /Midnight/);
			assert.match(await b.text(card), /Private folder/);
			await b.click('[data-tuning-change="corners"]');
			await activate(page, apply);
			await b.wait(marker("neon"));
			await b.wait(shown(undo));
			// A second test-only sign-in with access to just the conversation, in a fresh browser context.
			const reader = await person(page.server, { name: "Reader", in: [id], role: "viewer" }, ctx);
			await signIn(page, guest, reader, DESKTOP);
			await guest.open(`${page.origin}${path}`);
			await guest.wait(shown(`${apply}:enabled`));
			await guest.wait(marker("native"));
			assert.equal(await guest.evaluate(shown("[data-tuning-sync-notice]")), false);
			assert.doesNotMatch(await guest.text(card), /Midnight|Private folder/);
			assert.ok(await guest.evaluate(`document.querySelector('[data-tuning-change="corners"]').checked`));
			assert.equal(await guest.evaluate(shown('[data-tuning-change="sidebar"]')), false);
			assert.equal(await guest.evaluate(shown(undo)), false);
			await guest.click(reject);
			await guest.wait(`document.querySelectorAll('${apply}').length===1`);
			assert.deepEqual(await guest.evaluate(saved), []);
			assert.ok(await b.evaluate(marker("neon")));
			assert.ok(await b.evaluate(shown(undo)));
			assert.deepEqual(guest.errors, []);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await guest.close();
			await page.close(ctx);
		}
	},
);

test(
	"Sync: previews stay on the reviewing page; apply and undo follow the person without overwriting later edits",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const pad = await Browser.start();
		try {
			await language(page, "en");
			await page.open(`${ME}/appearance`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-status="off"]'));
			await b.click('[data-skin="midnight"]');
			await go(page, "sync");
			await b.click('[data-sync-action="start"]');
			await b.click("[data-sync-confirm]");
			await b.wait(shown('[data-tuning-status="on"]'));
			await signIn(page, pad, page.as, { width: 820, height: 1180, phone: true });
			await pad.open(`${page.origin}${ME}/appearance`);
			await expandSettings(pad);
			await pad.wait(shown('[data-tuning-status="on"]'));
			await pad.wait(marker("midnight"));
			await offer(
				page,
				`return await tools.edikabe__tuning__tools__propose({theme:'nord',corners:'soft',width:'wide'})`,
			);
			await b.wait(shown("[data-tuning-sync-notice]"));
			await b.wait(shown(apply));
			await b.click('[data-tuning-change="corners"]');
			await activate(page, preview);
			await b.wait(marker("nord"));
			await pad.reload();
			await pad.wait(shown('[data-tuning-status="on"]'));
			await pad.wait(marker("midnight"));
			// A change elsewhere cancels the comparison, not the other browser's update.
			await pad.click('[data-corner="round"]');
			await b.wait(marker("midnight", "round"));
			await b.wait(shown(`${preview}[aria-pressed="false"]`));
			await activate(page, apply);
			await b.wait(shown(undo));
			await pad.wait(marker("nord", "round"));
			await pad.wait(`!!document.querySelector('[data-tuning-width="wide"]')`);
			await activate(page, undo);
			await pad.wait(marker("midnight", "round"));
			await pad.wait(`!document.querySelector('[data-tuning-width]')`);
			await b.reload();
			await b.wait(shown("[data-tuning-sync-notice]"));
			await b.wait(shown(`${apply}:enabled`));
			await activate(page, apply);
			await b.wait(shown(undo));
			await pad.wait(marker("nord", "soft"));
			await pad.click('[data-skin="graphite"]');
			await b.wait(marker("graphite", "soft"));
			await activate(page, undo);
			await b.wait(`document.body.textContent.includes('Undo is no longer available')`);
			assert.ok(await pad.evaluate(marker("graphite", "soft")));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(pad.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await pad.close();
			await page.close(ctx);
		}
	},
);
