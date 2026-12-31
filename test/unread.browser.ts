import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { BROWSER_SKIP, DESKTOP, openPage, owner } from "@earendil-works/pi-roam/v1/testing";
import { go, ME, plugins, shown } from "./page.ts";

const item = (id: string) => `[data-coding-item="${id}"]`;
test("Native sidebar: mark, remove and revisit a conversation", { skip: BROWSER_SKIP }, async () => {
	const page = await openPage({ plugins, as: owner, viewport: DESKTOP }, ctx);
	const b = page.browser;
	try {
		const [first, second] = await page.server.host.root(async (host) => {
			const things = await host.get(Things, {});
			const workspace = await things.pi({}, host);
			const make = async (name: string) =>
				(
					await makeWorkspace(
						things,
						SessionWorkspace,
						{ workspace, name, input: {}, by: { kind: "person", person: page.as.person } },
						host,
					)
				).workspace;
			return [await make("One"), await make("Two")] as const;
		}, ctx);
		await page.open(ME);
		await go(page, "sidebar");
		await b.wait(shown('[data-tuning-manual-unread][aria-checked="false"]'));
		await b.click("[data-tuning-manual-unread]");
		await b.wait(shown('[data-tuning-manual-unread][aria-checked="true"]'));
		await page.open("/?app=pi.coding.app");
		await b.wait(shown(item(first)));
		async function action(id: string, command: string) {
			const box = await b.box(item(id));
			await b.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x + 25, y: box.y + 12 });
			const more = `${item(id)} [data-coding-more]`;
			await b.settled(more);
			await b.click(more);
			const button = `[data-coding-action="${command}"]`;
			await b.wait(shown(button));
			await b.wait(shown(`${button} svg`));
			await b.click(button);
			// The marker can appear before Pi finishes closing the old row menu.
			await b.wait(`!document.querySelector('[data-coding-menu]')`);
		}

		const mark = `${item(first)} [data-tuning-unread]`;
		const absent = `!document.querySelector('${mark}')`;
		await action(first, "edikabe.tuning.mark-unread");
		await b.wait(shown(mark));
		assert.equal(
			await b.evaluate(
				`getComputedStyle(document.querySelector('${item(first)} [data-coding-status]'),'::before').width`,
			),
			"8px",
		);
		assert.notEqual(
			await b.evaluate(`getComputedStyle(document.querySelector('${mark}'),'::after').content`),
			"none",
		);
		await action(first, "edikabe.tuning.clear-unread");
		await b.wait(absent);
		const open = (id: string) => b.click(`[data-coding-row="${id}"]`);
		await open(first);
		await b.wait(shown(`[data-coding-row="${first}"][aria-current="page"]`));
		await action(first, "edikabe.tuning.mark-unread");
		await b.wait(shown(mark));
		await open(second);
		await b.wait(shown(`[data-coding-row="${second}"][aria-current="page"]`));
		await b.wait(shown(mark));
		await open(first);
		await b.wait(absent);
		assert.deepEqual(b.errors, []);
		assert.deepEqual(page.server.errors, []);
	} finally {
		await page.close(ctx);
	}
});
