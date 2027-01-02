import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, TEST_MODEL_PROVIDER } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, language, ME, makeSession, ROOT, shown, sourceOnly } from "./page.ts";

const prism = process.env.TUNING_PRISM;
const pulse = process.env.TUNING_PULSE;

test(
	"Independent sidebar actions and shortcut dock, reversible across reload and A → B → A",
	{ skip: BROWSER_SKIP },
	async () => {
		const previous = process.env.TUNING_PIN_PREVIOUS;
		const dir = await mkdtemp(join(tmpdir(), "tuning-pin-"));
		const lens = prism ? await mkdtemp(join(tmpdir(), "pin-prism-")) : undefined;
		try {
			const stage = async (source: string) => cp(source, dir, { recursive: true, filter: sourceOnly });
			await stage(previous ?? ROOT);

			if (prism && lens) await cp(prism, lens, { recursive: true, filter: sourceOnly });
			const page = await openPage(
				{
					plugins: [TEST_MODEL_PROVIDER, ...(lens ? [lens] : []), ...(pulse ? [pulse] : []), dir],
					as: owner,
					viewport: DESKTOP,
					ownServer: "Sidebar rollback",
				},
				ctx,
			);
			const b = page.browser;
			try {
				const toggle = "[data-tuning-pin-actions]";
				const extra = "[data-tuning-pin-dock]";
				async function open() {
					await page.open(`${ME}/sidebar`);
					await expandSettings(b);
					await b.wait(shown("[data-tuning-align]"));
				}
				async function swap(source: string) {
					await b.open("about:blank");
					await rm(join(dir, "src"), { recursive: true });
					await stage(source);
					await page.server.apply(ctx);
					await open();
				}
				await language(page, "en");
				await open();
				if (previous) {
					await b.click("[data-tuning-align]");
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
					await swap(ROOT);
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
				}
				await b.wait(shown(`${toggle}[aria-checked=true]`));
				await b.wait(`document.body.textContent.includes('Pin sidebar actions')`);
				await language(page, "fr");
				await b.wait(`document.body.textContent.includes('Épingler les commandes')`);
				await b.wait(shown(`${extra}[aria-checked=true]`));
				await b.wait(`document.body.textContent.includes('Épingler le dock de raccourcis')`);
				const exercise = async (actions: boolean, dock = true) => {
					await b.wait(shown("[data-tuning-dock] [data-tuning-manage]"));
					const result = await b.evaluate(`(async ()=>{
const outer=document.querySelector('[data-coding-rail-scroll]');
const h=outer.querySelector('[data-coding-rail-actions]');
const p=outer.querySelector('[data-coding-section="edikabe.pulse.activity"]');
const list=outer.querySelector('[data-coding-browse]');
const s=${actions}?list:outer;
const fill=document.createElement('div');fill.style.minHeight='2500px';list.append(fill);
const d=outer.querySelector('[data-tuning-dock]');
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const shadow=()=>{const style=getComputedStyle(h,'::after');return style.backgroundImage.startsWith('linear-gradient(') && parseFloat(style.height) <= parseFloat(getComputedStyle(document.documentElement).fontSize)/2 && style.pointerEvents==='none'};
s.scrollTop=500;await frame();await frame();
const rect=e=>e.getBoundingClientRect();
const state={shadow:shadow(),visible:s.clientHeight>=outer.clientHeight/2-12,scroll:s.scrollTop,fixed:Math.round(rect(h).top-rect(outer).top)===0,
clear:getComputedStyle(h).backgroundImage==='none' && getComputedStyle(h).backgroundColor==='rgba(0, 0, 0, 0)',
gap:s===list && rect(list).top-rect(h).bottom>=6,
single:outer.querySelectorAll('[data-tuning-dock]').length===1, dock:rect(d).top>=rect(outer).top && rect(d).bottom<=rect(outer).bottom, pulseScroll:!p || rect(p).top<rect(s).top};
s.scrollTop=0;await frame();await frame();fill.remove();return {...state,rest:shadow()};})()`);
					assert.deepEqual(result, {
						shadow: actions,
						rest: false,
						visible: true,
						scroll: 500,
						fixed: actions,
						clear: true,
						gap: actions,
						single: true,
						dock,
						pulseScroll: true,
					});
				};
				const session = prism ? await makeSession(page) : undefined;
				const inSession = async (actions: boolean) => {
					if (!session) return;
					await page.open(`/at/w/${session}?app=pi.coding.app`);
					await b.wait(shown("[data-prism-sidebar-focus]"));
					await exercise(actions);
					await open();
				};
				await inSession(true);
				await exercise(true);
				await b.click(extra);
				await exercise(true, false);
				await b.click(extra);
				await b.click(toggle);
				await b.wait(shown(`${toggle}[aria-checked=false]`));
				await exercise(false);
				await inSession(false);
				await b.click(extra);
				await exercise(false, false);
				await open();
				await b.wait(shown(`${toggle}[aria-checked=false]`));
				await b.wait(shown(`${extra}[aria-checked=false]`));
				if (previous) {
					await swap(previous);
					await b.wait(shown("[data-tuning-align][aria-checked=false]"));
					assert.equal(await b.evaluate(shown(toggle)), false);
				}
				assert.deepEqual(b.errors, []);
			} finally {
				await page.close(ctx);
			}
		} finally {
			if (lens) await rm(lens, { recursive: true, force: true });
			await rm(dir, { recursive: true, force: true });
		}
	},
);
