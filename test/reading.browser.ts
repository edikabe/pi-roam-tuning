import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx, sessionOf, until, uuidv7, withTicks } from "@earendil-works/pi-roam/v1";
import { AgentConversation, ROOT_MAIN } from "@earendil-works/pi-roam/v1/sessions";
import {
	BROWSER_SKIP,
	callAnswer,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	PHONE,
	within,
} from "@earendil-works/pi-roam/v1/testing";
import type { ConversationView } from "@earendil-works/pi-roam/v1/web";
import { css, go, language, ME, makeSession, plugins, scheme, shot, shown } from "./page.ts";

const field = "[data-message]";
const prompt = '[data-transcript-user="own"]';
const answer = '[data-transcript-answer="final"]';
const row = "[data-tuning-question]";
const popover = "[data-tuning-index]";
const search = `${popover} input`;
const closed = `!document.querySelector('${popover}')`;
const visible = (selector: string) =>
	`Array.from(document.querySelectorAll('${selector}')).filter(el=>el.getClientRects().length).map(el=>el.textContent)`;
const toggle = "[data-tuning-index-toggle]";
async function send(page: OpenedPage, question: string, reply: string) {
	const b = page.browser;
	await b.wait(shown(field));
	await b.type(field, question);
	await b.click("[data-composer-send]:not(:disabled)");
	await b.wait(
		`Array.from(document.querySelectorAll('${answer} [data-transcript-markdown]')).some(e=>e.textContent.includes(${JSON.stringify(reply)}))`,
	);
}
async function enable(page: OpenedPage, breadcrumbs = true, marks = false) {
	const b = page.browser;
	await page.open(ME);
	await go(page, "conversations");
	await b.wait(shown('[data-tuning-status="off"]'));
	for (const selector of [
		"[data-tuning-reading-index]",
		...(marks ? ["[data-tuning-reading-marks]", "[data-tuning-reading-resume]"] : []),
		...(breadcrumbs ? ["[data-tuning-reading-breadcrumbs]"] : []),
		'[data-tuning-reading-times="hover"]',
		"[data-tuning-reading-zen]",
		"[data-tuning-reading-apply]",
	])
		await b.click(selector);
	await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
}
test(
	"Clickable title opens a searchable index over the native thread without losing a draft",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const id = await makeSession(
				page,
				[
					callAnswer("codemode", { code: "return 48" }),
					"Je choisirais **48 stries**, avec des bords arrondis.",
					"Un diamètre de **12 cm** laisse de la place à la plante.",
					"Oui, le **PETG** résistera mieux à l’humidité.",
				],
				"🪴 Cache-pot strié",
			);
			const path = `/at/w/${id}?app=pi.coding.app`;
			await language(page, "fr");
			await page.open(path);
			await scheme(page, "dark");
			await b.wait(shown(field));
			assert.equal(await b.evaluate(shown("[data-tuning-reader]")), false);
			await enable(page);
			await page.open(path);
			await b.wait(shown(`nav[data-tuning-crumbs] ${toggle}`));
			assert.match(await b.text(toggle), /Cache-pot strié/);
			assert.equal(
				await b.evaluate(
					`!!document.querySelector('[data-tuning-step],[data-tuning-read],[data-tuning-zen],[data-tuning-clock]')`,
				),
				false,
			);

			await b.click(toggle);
			await b.wait(shown("[data-tuning-index] output"));
			await b.escape();
			await b.wait(closed);
			await b.wait(`document.activeElement===document.querySelector('${toggle}')`);
			await send(page, "Combien de stries pour mon cache-pot ?", "48 stries");
			await send(page, "Quel diamètre pour le pot ?", "12 cm");
			await send(page, "Je peux utiliser du PETG ?", "PETG");

			await b.type(field, "Mon brouillon");
			await shot(page, "flow");
			const technical = "[data-transcript-activity]";
			await b.wait(`!!document.querySelector('${technical}')`);
			await b.wait(shown("[data-tuning-details]"));
			assert.equal(await b.evaluate(shown(technical)), false);
			await b.click("[data-tuning-details]");
			await b.wait(shown(technical));
			await b.click("[data-tuning-details]");
			await b.wait(`!(${shown(technical)})`);
			// Move both pointer and focus off the disclosure before checking the idle state.
			await b.click(field);
			await b.wait(shown(`${answer} time`));
			assert.equal(await css(page, `${answer} time`, "opacity"), "0");
			const message = await b.box(`${answer} p`);
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: message.x + 4, y: message.y + 4 });
			await b.wait(`getComputedStyle(document.querySelector('${answer} time')).opacity==='1'`);
			await b.click(toggle);
			await b.wait(shown(row));
			await b.wait(`document.activeElement===document.querySelector('${search}')`);
			await b.wait(`document.querySelectorAll('${row}').length===3`);
			await b.settled(popover);
			await shot(page, "title");
			await b.type(search, "DIAMETRE");
			await b.wait(`document.querySelectorAll('${row}').length===1`);
			await b.enter();
			await b.wait(closed);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('diamètre')`);
			assert.equal((await b.evaluate<string[]>(visible(answer))).length, 3);
			await b.click(toggle);
			await b.wait(shown(`${row}[aria-current=true]`));
			assert.match(await b.text(`${row}[aria-current=true]`), /diamètre/);
			assert.equal(await b.evaluate(`document.querySelectorAll('${row}').length`), 3);
			await b.click(field);
			await b.wait(closed);
			await b.evaluate(`document.querySelector('${toggle}').focus()`);
			await b.enter();
			await b.wait(shown(search));
			await b.type(search, "aucun résultat");
			await b.wait(shown(`${popover} output`));
			await b.escape();
			await b.wait(closed);
			await language(page, "en");
			await b.wait(shown(`${toggle}[title="Question index"]`));
			assert.equal(
				await b.evaluate(
					`document.querySelector('${field}').value??document.querySelector('${field}').textContent`,
				),
				"Mon brouillon",
			);
			await b.size(PHONE);
			await b.click(toggle);
			await b.wait(shown(row));
			await b.settled(popover);
			await shot(page, "phone");
			assert.ok(
				await b.evaluate(`document.querySelector('${popover}').getBoundingClientRect().right<=innerWidth+1`),
			);
			await b.reload();
			await b.wait(shown(toggle));
			await b.wait(closed);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} catch (error) {
			await shot(page, "failure");
			console.log(b.errors.slice(0, 2), page.server.errors.slice(0, 1));
			throw error;
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Long discussions · page back, reveal and revisit an older question with the grouped rail",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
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
			await enable(page, true, true);
			await go(page, "sidebar");
			await b.click('[data-tuning-mode="grouped"]');
			await b.click("[data-tuning-apply-layout]");
			await b.wait(shown("[data-tuning-grouped]"));
			await page.open(path);
			await b.wait(shown("[data-tuning-grouped]"));
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.wait(shown("[data-tuning-earlier]:enabled"));
			await b.click("[data-tuning-earlier]");
			await b.wait(`document.querySelectorAll('${row}').length===54`);
			await b.click(row);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('Prompt #1.')`);
			await b.wait(closed);
			await b.click(toggle);
			await b.wait(shown(row));
			await b.type(search, "#54.");
			await b.wait(`document.querySelectorAll('${row}').length===1`);
			await b.click(row);
			await b.wait(closed);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('Prompt #54.')`);
			await b.click(toggle);
			await b.wait(`document.querySelectorAll('${row}').length===54`);
			await b.type(search, "#1.");
			await b.wait(`document.querySelectorAll('${row}').length===1`);
			await b.click(row);
			await b.wait(closed);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('Prompt #1.')`);
			// Save an early answer, leave the loaded page and resolve only the marked entry on reopen.
			const firstAnswer = '[data-tuning-mark="answer"]';
			await b.wait(shown(firstAnswer));
			await b.click(firstAnswer);
			await b.wait(shown(`${firstAnswer}[aria-pressed=true]`));
			await b.reload();
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.wait(shown("[data-tuning-earlier]:enabled"));
			const mark = '[data-tuning-bookmark="answer"]';
			await b.wait(shown(mark));
			assert.match(await b.text(mark), /Reply #1\./);
			assert.equal(
				await b.evaluate(`!!document.querySelector('[data-tuning-question]')?.textContent.includes('Prompt #1.')`),
				false,
			);
			await b.settled(mark);
			await b.click(mark);
			await b.wait(closed);
			await b.wait(
				`document.querySelector('[data-reveal-entry] [data-transcript-answer]')?.textContent.includes('Reply #1.')`,
			);
			await b.click(toggle);
			await b.wait(shown(mark));
			assert.equal(await b.evaluate(`!!document.querySelector('${row}[aria-current=true]')`), false);
			await b.click("[data-tuning-earlier]");
			await b.wait(`document.querySelector('${row}[aria-current=true]')?.textContent.includes('Prompt #1.')`);
			await b.escape();
			await b.wait(closed);
			// Resume near the beginning, beyond both the initially drawn rows and the live page.
			const scroll = `document.querySelector('[data-transcript-scroller]')`;
			const old = `Array.from(document.querySelectorAll('${answer}')).find(e=>e.textContent.includes('Reply #4.'))?.closest('[data-row-key]')`;
			await b.wait(`!!${old}`);
			await b.evaluate(
				`(()=>{const s=${scroll};const r=${old}.getBoundingClientRect();s.dispatchEvent(new Event('touchmove'));s.scrollBy({top:r.top-s.getBoundingClientRect().top+12,behavior:'instant'})})()`,
			);
			await b.wait(
				`Object.entries(localStorage).some(([k,v])=>k.endsWith(':edikabe.tuning.positions:') && 'entry:'+JSON.parse(v).value[0]?.id===${old}.dataset.scrollAnchor)`,
			);
			await page.open(path);
			await b.wait(
				`!!${old} && !${scroll}.hasAttribute('data-restoring') && Math.abs(${old}.getBoundingClientRect().top-${scroll}.getBoundingClientRect().top+12)<2`,
			);
			assert.equal(await b.evaluate(shown("[data-reveal-entry]")), false);
			await b.click(toggle);
			await b.wait(shown(mark));
			await b.click(mark);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('Reply #1.')`);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} catch (error) {
			await shot(page, "failure-long");
			console.log(b.errors.slice(0, 2));
			throw error;
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Phone · follow new questions, tap for times, keep exact links and leave with breadcrumbs",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: PHONE }, ctx);
		const b = page.browser;
		try {
			const id = await makeSession(page, ["First reply.", "Second reply.", "Third reply."]);
			const path = `/at/w/${id}?app=pi.coding.app`;
			await enable(page);
			await page.open(path);
			await b.wait(shown(toggle));
			await send(page, "First prompt", "First reply.");
			const entry = await b.evaluate<string>(
				`document.querySelector('${answer}').closest('[data-row-key]').dataset.scrollAnchor.slice(6)`,
			);
			await send(page, "Second prompt", "Second reply.");
			await b.click(toggle);
			await b.wait(shown(row));
			await b.click(row);
			await b.wait(closed);
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('First prompt')`);
			const time = `${prompt} time`;
			await b.wait(shown(time));
			assert.equal(await css(page, time, "opacity"), "0");
			const { x, y, width, height } = await b.box(`${prompt} p`);
			for (const expected of ["1", "0"]) {
				await b.call("Input.dispatchTouchEvent", {
					type: "touchStart",
					touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
				});
				await b.call("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
				await b.wait(`getComputedStyle(document.querySelector('${time}')).opacity==='${expected}'`);
			}
			await shot(page, "phone-jump");
			await send(page, "Third prompt", "Third reply.");
			await b.wait(`${visible(answer)}.length===3`);
			await page.open(`/at/w/${id}/-/~c/${ROOT_MAIN}/~entry/${entry}?app=pi.coding.app`);
			await b.wait(shown(toggle));
			await b.wait(`document.querySelector('[data-reveal-entry]')?.textContent.includes('First reply.')`);
			await b.click("a[data-tuning-crumb]:not([aria-current])");
			await b.wait(`!document.querySelector('[data-tuning-reader]')`);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} catch (error) {
			await shot(page, "failure-phone");
			console.log(b.errors.slice(0, 2));
			throw error;
		} finally {
			await page.close(ctx);
		}
	},
);

// Check the shared center of the two columns, including the native dock that
// holds the presence and subagent controls above the input.
async function checkAlignment(page: OpenedPage) {
	const b = page.browser;
	await b.wait(shown(field));
	await b.settled("[data-composer]");
	const reader = await b.box("[data-tuning-reader]");
	const content = await b.box("[data-transcript-scroller] > [data-selectable]");
	const list = await b.box("[data-transcript-scroller]");
	const composer = await b.box("[data-composer]");
	const dock = await b.box("[data-tuning-reader] + :has([data-main-foot])");
	const offset = composer.x + composer.width / 2 - content.x - content.width / 2;
	assert.ok(Math.abs(offset) <= 1, `composer offset: ${offset}px at ${reader.width}px`);
	assert.ok(Math.abs(list.width - dock.width) <= 1, `dock ${dock.width}, list ${list.width}`);
	assert.ok(Math.abs(list.width - reader.width) <= 1);
}

test(
	"Title only · index without breadcrumbs never reserves space or displaces the dock",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const id = await makeSession(page, ["A full thread."], "A very long title ".repeat(6));
			const path = `/at/w/${id}?app=pi.coding.app`;
			await enable(page, false);
			await page.open(path);
			await b.wait(shown(toggle));
			await send(page, "test 1, 2, 1, 2", "A full thread.");
			for (const viewport of [DESKTOP, PHONE, { ...DESKTOP, width: 2560 }]) {
				await b.size(viewport);
				await checkAlignment(page);
				assert.equal(await b.evaluate(shown("[data-tuning-crumbs]")), false);
				assert.ok(await b.evaluate(`document.querySelector('[data-tuning-reader]').scrollWidth<=innerWidth`));
				await b.click(toggle);
				await b.wait(shown(row));
				await checkAlignment(page);
				await b.click(`${popover} button[title]`);
				await b.wait(closed);
			}
			for (const width of ["compact", "wide", "full"]) {
				await page.open(ME);
				await go(page, "conversations");
				await b.click(`[data-width-option="${width}"]`);
				await b.wait(`!!document.querySelector('[data-tuning-width="${width}"]')`);
				await page.open(path);
				await b.wait(shown(toggle));
				await checkAlignment(page);
			}
			assert.deepEqual(b.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Independent breadcrumbs, timestamps and Zen without the title menu or toolbar",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const id = await makeSession(page, ["Hello!"]);
			await page.open(ME);
			await go(page, "conversations");
			await b.click("[data-tuning-reading-breadcrumbs]");
			await b.click('[data-tuning-reading-times="always"]');
			await b.click("[data-tuning-reading-zen]");
			await b.click("[data-tuning-reading-apply]");
			await b.wait(`!document.querySelector('[data-tuning-reading-apply]')`);
			await page.open(`/at/w/${id}?app=pi.coding.app`);
			await b.wait(shown(`a[data-tuning-crumb="${id}"][aria-current="page"]`));
			await send(page, "Hi", "Hello!");
			await b.wait(shown(`${answer} time`));
			assert.equal(await css(page, `${answer} time`, "opacity"), "1");
			assert.equal(await b.evaluate(shown(toggle)), false);
			assert.equal(await b.evaluate(shown("[data-tuning-zen]")), false);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Question reveal · a single outline follows the selected bubble after a title jump",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const id = await makeSession(page, ["Première réponse", "Seconde réponse"]);
			await enable(page);
			await b.click('[data-tuning-highlight="conversations"]');
			await page.open(`/at/w/${id}?app=pi.coding.app`);
			await send(page, "test 1, 2, 1, 2", "Première");
			await send(page, "Autre question", "Seconde");
			const bubble = `${prompt} > :first-child`;
			const gap = (await b.box(`${bubble} p`)).x - (await b.box(bubble)).x;
			const size = await css(page, `${bubble} p`, "font-size");
			assert.ok(gap > 0);
			for (const direction of ["previous", "next"]) {
				await b.click(toggle);
				await b.wait(`document.querySelectorAll('${row}').length===2`);
				await b.click(direction === "previous" ? row : `${row}:last-child`);
				await b.wait(closed);
				assert.equal((await b.box(`${bubble} p`)).x - (await b.box(bubble)).x, gap);
				assert.equal(await css(page, `${bubble} p`, "font-size"), size);
				const target = `[data-reveal-entry] > ${prompt}`;
				await b.wait(
					`document.querySelector('${target}')?.textContent.includes('${direction === "previous" ? "test" : "Autre"}')`,
				);
				await shot(page, `single-${direction}`);
				assert.equal(await css(page, target, "outline-style"), "none");
				assert.equal(await css(page, `${target} > :first-child`, "outline-style"), "solid");
				assert.equal(await css(page, `${target} > :first-child`, "box-shadow"), "none");
				assert.notEqual(
					await css(page, `[data-row-key]:not([data-reveal-entry]) > ${prompt} > :first-child`, "box-shadow"),
					"none",
				);
			}
		} finally {
			await page.close(ctx);
		}
	},
);
