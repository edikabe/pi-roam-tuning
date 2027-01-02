import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, sessionOf, until, uuidv7, withTicks } from "@earendil-works/pi-roam/v1";
import { AgentConversation, ROOT_MAIN } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner, within } from "@earendil-works/pi-roam/v1/testing";
import type { ConversationView } from "@earendil-works/pi-roam/v1/web";
import { go, ME, makeSession, plugins, shown } from "./page.ts";

const scroll = `document.querySelector('[data-transcript-scroller]')`;
const distance = `(${scroll}.scrollHeight-${scroll}.clientHeight-${scroll}.scrollTop)`;
const frames = `new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))`;
test(
	"Reading · earlier pages without browser anchoring preserve the wheel displacement",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await b.call("Page.addScriptToEvaluateOnNewDocument", {
				source: `const supports=CSS.supports.bind(CSS); CSS.supports=(...args)=>args[0]==='font'&&args[1]==='-apple-system-body'||supports(...args)`,
			});
			const replies = Array.from({ length: 54 }, (_, i) => `Reply #${i + 1}.`);
			const id = await makeSession(page, replies);
			const path = `/at/w/${id}?app=pi.coding.app`;
			const client = await page.server.client(page.as, ctx);
			await client.root(async (host) => {
				const feed = await host.get(AgentConversation, { session: sessionOf(id), conversation: ROOT_MAIN });
				for (const [i, reply] of replies.entries()) {
					await withTicks(feed, "send")!.submit(
						{ parts: [`Prompt #${i + 1}.`], whenBusy: "steer", requestId: uuidv7() },
						host,
					);
					await until(
						withTicks(feed, "read")!.view,
						(value) => {
							const last = (value as ConversationView | null)?.entries.at(-1);
							return last?.kind === "pi.assistant" && JSON.stringify(last.model).includes(reply);
						},
						within("committed reply", host),
					);
				}
			}, ctx);
			await page.open(ME);
			await go(page, "conversations");
			await b.click("[data-tuning-reading-stable]");
			await b.click("[data-tuning-reading-apply]");
			await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
			await page.open(path);
			await b.wait(shown("[data-message]"));
			await b.wait(`${scroll}?.scrollHeight>2*${scroll}?.clientHeight && ${distance}<1`);
			await b.evaluate(frames);
			const height = await b.evaluate<number>(
				`(()=>{const s=${scroll};s.style.overflowAnchor='none'; const h=s.scrollHeight;s.dispatchEvent(new WheelEvent('wheel',{deltaY:-72,bubbles:true}));s.scrollBy({top:-72,behavior:'instant'});return h})()`,
			);
			await b.wait(`${scroll}.scrollHeight>${height}`);
			await b.evaluate(frames);
			assert.ok(
				Math.abs((await b.evaluate<number>(distance)) - 72) <= 1,
				`distance = ${await b.evaluate(distance)}`,
			);
			// Simulate an older row finishing layout. A second resize coincides
			// with a continued wheel gesture, then the extra space collapses.
			const older = `${scroll}.querySelector('[data-selectable] > [data-row-key]:not([data-row-key="edge"])')`;
			let expected = 72;
			for (const [extra, up] of [
				[18, 0],
				[32, 11],
				[0, 0],
			]) {
				await b.evaluate(
					`(()=>{
                        const s=${scroll}, r=${older};
                        if(r.getBoundingClientRect().bottom>s.getBoundingClientRect().top)throw Error('not above');
                        r.style.marginBlockEnd='${extra}px';
                        if(${up}){
                            s.dispatchEvent(new WheelEvent('wheel',{deltaY:-${up},bubbles:true}));
                            s.scrollBy({top:-${up},behavior:'instant'});
                        }
                    })()`,
				);
				await b.evaluate(frames);
				expected += up;
				const actual = await b.evaluate<number>(distance);
				assert.ok(Math.abs(actual - expected) <= 1, `late layout: ${actual}, expected ${expected}`);
			}
			await b.click("[data-transcript-to-end][data-shown] button");
			await b.wait(`${distance}<1`);
		} finally {
			await page.close(ctx);
		}
	},
);
for (const reversed of [false, true])
	test(`Typing · preserve place, reversed=${reversed}`, { skip: BROWSER_SKIP }, async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			if (reversed)
				await b.call("Page.addScriptToEvaluateOnNewDocument", {
					source: `const supports=CSS.supports.bind(CSS); CSS.supports=(...args)=>args[0]==='overflow-anchor'?false:supports(...args);document.addEventListener('DOMContentLoaded',()=>{let style=document.createElement('style');style.textContent='*{overflow-anchor:none!important}';document.head.append(style)})`,
				});
			const id = await makeSession(page, [Array.from({ length: 80 }, (_, i) => `Paragraph ${i + 1}.`).join("\n\n")]);
			await page.open(ME);
			await go(page, "conversations");
			const toggle = "[data-tuning-reading-stable]";
			await b.wait(shown(`${toggle}[aria-checked="false"]`));
			await b.click(toggle);
			await b.click("[data-tuning-reading-cancel]");
			await b.wait(shown(`${toggle}[aria-checked="false"]`));
			await b.click(toggle);
			await b.click("[data-tuning-reading-apply]");
			await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
			await page.open(`/at/w/${id}?app=pi.coding.app`);
			await b.wait(shown("[data-message]"));
			await b.type("[data-message]", "hi");
			await b.click("[data-composer-send]:not(:disabled)");
			const row = `document.querySelector('[data-transcript-answer="final"]')`;
			await b.wait(
				`${row}?.textContent.includes('Paragraph 80.') && ${scroll}.hasAttribute('data-reversed')===${reversed} && ${scroll}.scrollHeight>3*${scroll}.clientHeight`,
			);
			await b.evaluate(frames);
			const y = `${row}.getBoundingClientRect().top`;
			const before = await b.evaluate(y);
			const height = await b.evaluate<number>(`${scroll}.clientHeight`);
			await b.type("[data-message]", "draft ".repeat(120));
			await b.wait(`${scroll}.clientHeight<${height}`);
			await b.evaluate(frames);
			await b.evaluate(frames);
			assert.equal(await b.evaluate(y), before);
			assert.equal(await b.evaluate(`${scroll}.hasAttribute('data-restoring')`), false);
			await b.click("[data-transcript-to-end][data-shown] button");
			await b.wait(reversed ? `${scroll}.scrollTop===0` : `${distance}<1`);
		} finally {
			await page.close(ctx);
		}
	});
