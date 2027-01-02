import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { language, ME, makeSession, plugins, ROOT, rightClick, shown, sourceOnly } from "./page.ts";

const url = "https://example.org/page?x=1&x=2#hash";
const link = "[data-transcript-markdown] a";
const toggle = "[data-tuning-link-menu]";
const prefer = "[data-tuning-prefer-handlers]";
const actions = "[data-tuning-show-actions]";
const menu = "[data-tuning-links]";
const item = (id: string) => `[data-link-choice="${id}"]`;
test(
	"Coding link actions: opt in, live languages, clipboard, stale links, native click, reset",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			const session = await makeSession(page, [`[**Details**](${url})`]);
			await language(page, "en");
			const path = `/at/w/${session}?app=pi.coding.app`;
			await page.open(path);
			await b.wait(shown("[data-message]"));
			await b.type("[data-message]", "Links");
			await b.enter();
			await b.wait(shown(link));
			const emit = `document.querySelector('${link}').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))`;
			assert.equal(await b.evaluate(emit), true);
			await page.open(`${ME}/tweaks`);
			await b.wait(shown(`${toggle}[aria-checked=false]`));
			await b.click(toggle);
			await b.wait(shown(actions));
			await b.click(prefer);
			await page.open(path);
			await b.wait(shown(link));
			await b.evaluate(
				`(()=>{const a=document.querySelector('${link}'); window.clicks=[];a.addEventListener('click',e=>{window.clicks.push(e.edikabeTuningNativeV1);e.preventDefault()}); Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.deny)throw Error();window.copied=text}}});})()`,
			);
			const pref = `document.querySelector('${link}').dispatchEvent(new CustomEvent('edikabe.tuning.link-preference.v1',{bubbles:true,cancelable:true}))`;
			assert.equal(await b.evaluate(pref), false);
			const open = async () => {
				await b.wait(`!document.querySelector('${menu}')`);
				await rightClick(b, `${link} strong`);
				await b.wait(shown(menu));
			};
			const choose = async (id: string) => {
				await b.settled(item(id));
				await b.click(item(id));
				await b.wait(`!document.querySelector('${menu}')`);
			};
			await b.evaluate(`document.querySelector('${link}').focus()`);
			assert.equal(await b.evaluate(emit), false);
			await b.wait(shown(menu));
			await b.escape();
			await b.wait(`!document.querySelector('${menu}')`);
			await b.evaluate(
				`document.querySelector('${link}').addEventListener('edikabe.tuning.link-actions.v1',e=>e.detail.add({id:'demo.details', label:'Details', group:'handler',token:'1', run:()=>window.ran=true}),{once:true})`,
			);
			await open();
			await choose("demo.details");
			await b.wait(shown("[data-tuning-link-notice]"));
			assert.equal(await b.evaluate("!!window.ran"), false);
			await open();
			assert.equal(await b.text(item("normal")), "Open normally");
			assert.equal(await b.evaluate(`document.querySelector('${item("browser")}').href`), url);
			await language(page, "fr");
			await b.wait(`document.querySelector('${item("copy")}')?.textContent==='Copier l’adresse du lien'`);
			await choose("copy");
			assert.equal(await b.evaluate("window.copied"), url);
			await open();
			await choose("normal");
			assert.deepEqual(await b.evaluate("window.clicks"), [true]);
			await b.evaluate("window.deny=true");
			await open();
			await choose("copy");
			await b.wait(`document.querySelector('[data-tuning-link-notice]')?.innerText.includes('Impossible')`);
			await open();
			await b.evaluate(`document.querySelector('${link}').href='https://example.org/changed'`);
			await choose("normal");
			assert.deepEqual(await b.evaluate("window.clicks"), [true]);
			await b.evaluate(`document.querySelector('${link}').setAttribute('download','')`);
			assert.equal(await b.evaluate(emit), true);
			await page.open(`${ME}/tweaks`);
			await b.wait(shown(actions));
			await b.click(actions);
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(shown(`${toggle}[aria-checked=false]`));
			await b.wait(shown(`${prefer}[aria-checked=true]`));
			await b.click(toggle);
			await b.wait(shown(`${actions}[aria-checked=true]`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

const previous = process.env.TUNING_LINK_PREVIOUS;
if (previous)
	test("link settings are additive and reversible across Tuning A → B → A → B", { skip: BROWSER_SKIP }, async () => {
		const dir = await mkdtemp(join(tmpdir(), "tuning-link-trial-"));
		try {
			await cp(previous, dir, { recursive: true, filter: sourceOnly });
			const page = await openPage(
				{ plugins: [dir], as: owner, viewport: DESKTOP, ownServer: "Disposable link menu rollback" },
				ctx,
			);
			const b = page.browser;
			const tabs = "[data-tuning-terminal-tabs]";
			const checked = (selector: string, state: boolean) => b.wait(shown(`${selector}[aria-checked=${state}]`));
			const swap = async (source: string) => {
				await b.open("about:blank");
				await rm(join(dir, "src"), { recursive: true });
				await cp(source, dir, { recursive: true, filter: sourceOnly });
				await page.server.apply(ctx);
				await page.open(`${ME}/tweaks`);
			};
			try {
				await page.open(`${ME}/tweaks`);
				await checked(tabs, false);
				await b.click(tabs);
				await checked(tabs, true);
				await swap(ROOT);
				await checked(tabs, true);
				await checked(toggle, false);
				await b.click(toggle);
				await checked(actions, true);
				await b.click(actions);
				await checked(actions, false);
				await swap(previous);
				await checked(tabs, true);
				assert.equal(await b.evaluate(`!!document.querySelector('${toggle}')`), false);
				await b.click(tabs);
				await checked(tabs, false);
				await swap(ROOT);
				await checked(toggle, true);
				await checked(actions, false);
				await checked(tabs, false);
				assert.deepEqual(b.errors, []);
				assert.deepEqual(page.server.errors, []);
			} finally {
				await page.close(ctx);
			}
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
