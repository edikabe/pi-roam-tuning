import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { expandSettings, go, language, ME, plugins, shown } from "./page.ts";

test(
	"Terminal switch: native markup, delayed access, kept tab and reset without launching a shell",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: PHONE }, ctx);
		const b = page.browser;
		const toggle = "[data-tuning-auto-terminal]";
		try {
			await page.open(`${ME}/conversations`);
			await expandSettings(page.browser);
			await b.wait(shown('[data-tuning-section="conversations"]'));
			await b.wait(`!document.querySelector('${toggle}')`);
			await go(page, "tweaks");
			await b.wait(shown(`${toggle}[aria-checked="false"]`));
			await b.click(toggle);
			await b.wait(shown(`${toggle}[aria-checked="true"]`));
			await page.open(`${ME}/tweaks`);
			await b.wait(shown(`${toggle}[aria-checked="true"]`));
			await b.evaluate(`(()=>{
const tab=document.createElement('div'); tab.id='test-tab';
tab.innerHTML='<section data-terminals-pane><div data-terminals-empty><button data-terminals-new disabled>New</button></div></section>';
window.count=0;tab.addEventListener('click',()=>window.count++); document.body.append(tab);
})()`);
			await b.evaluate(`document.querySelector('#test-tab button').disabled=false`);
			await b.wait("window.count===1");
			await b.evaluate(
				`document.querySelector('#test-tab section').replaceChildren(document.querySelector('#test-tab section div').cloneNode(true))`,
			);
			await b.evaluate(`document.querySelector('#test-tab').setAttribute('data-coding-strip-kept','')`);
			await b.wait("window.count===1");
			await b.evaluate(`document.querySelector('#test-tab').removeAttribute('data-coding-strip-kept')`);
			await b.wait("window.count===2");
			await b.evaluate(`document.querySelector('#test-tab').remove()`);
			await b.click("[data-tuning-reset]");
			await b.click("[data-tuning-confirm]");
			await b.wait(shown(`${toggle}[aria-checked="false"]`));
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Terminal tabs keep New at the top left for one or many rows, and leave mobile alone",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		const tabs = "[data-tuning-terminal-tabs]";
		const hide = "[data-tuning-hide-single]";
		try {
			await page.open(`${ME}/tweaks`);
			await language(page, "fr");
			await b.wait(shown(`${tabs}[aria-checked="false"]`));
			await b.click(tabs);
			await b.wait(shown(`${hide}[aria-checked="true"]`));
			await b.evaluate(`(()=>{
const pane=document.createElement('section');pane.dataset.terminalsPane='';pane.id='fixture';
pane.innerHTML=\`<style>:where(#fixture){display:flex;flex-direction:column;position:fixed;top:0;left:0;width:360px;height:200px;pointer-events:none}:where(#work){display:flex;flex:1}:where(#main){flex:1}:where(#list){display:flex;flex-direction:column;width:130px}:where(#tree){display:flex;flex-direction:column}</style>
<div id="work"><div id="main">Shell</div><div data-terminals-splitter></div>
<nav id="list" data-terminals-list><div><button data-terminals-new>+</button></div><div id="tree" role="tree"><div data-terminals-item><span>Terminal 1</span><span><button data-terminals-kill>×</button></span></div></div></nav></div>
<div data-terminals-footer>Running</div>\`;
const sheet=new CSSStyleSheet();sheet.replaceSync(pane.firstChild.textContent);pane.firstChild.remove();document.adoptedStyleSheets.push(sheet);
document.body.append(pane);window.box=s=>pane.querySelector(s).getBoundingClientRect();
})()`);
			const compact = `box('#main').width===360 && box('[data-terminals-new]').bottom<=box('#main').top && box('[data-terminals-new]').left===box('#main').left && box('[data-terminals-kill]').bottom<=box('#main').top && box('[data-terminals-kill]').width>0`;
			await b.wait(compact);
			const label = `getComputedStyle(document.querySelector('#fixture [data-terminals-new]'),'::after').content`;
			await b.wait(
				`${label}.includes('Nouveau terminal') && box('[data-terminals-new]').width>100 && box('[data-terminals-kill]').left-box('[data-terminals-new]').right>=10`,
			);
			await language(page, "en");
			await b.wait(`${label}.includes('New terminal')`);
			await b.click(hide);
			await b.wait(`box('#list').bottom<=box('#main').top && ${label}==='none'`);
			await b.click(hide);
			await b.wait(compact);
			await b.evaluate(
				`(()=>{const tree=document.querySelector('#tree');for(let i=0;i<8;i++)tree.append(tree.firstChild.cloneNode(true))})()`,
			);
			await b.wait(
				`box('#list').bottom<=box('#main').top && box('#main').width===360 && box('[data-terminals-new]').left===box('#main').left && box('[data-terminals-new]').right<=box('#tree').left && ${label}==='none' && document.querySelector('#tree').scrollWidth>360`,
			);
			await b.evaluate(`document.querySelector('#fixture').setAttribute('data-narrow','')`);
			await b.wait(`box('#main').width===230`);
			await b.evaluate(`document.querySelector('#fixture').removeAttribute('data-narrow')`);
			await b.click(tabs);
			await b.wait(`box('#main').width===230`);
		} finally {
			await page.close(ctx);
		}
	},
);
