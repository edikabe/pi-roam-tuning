import { Menu, useCommand, useMessages, usePopup } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";
import { useGroupFolds } from "../organization/folds.tsx";
import { groupMessages } from "../organization/messages.ts";
import { type BindRail, branchItems } from "./branches.ts";
import { collapseAll, collapseSidebar } from "./collapse.ts";
import { branchOf, browseOf, collapseTree, expandTree, heading, rowButton } from "./disclosures.ts";

type Target = { button: HTMLButtonElement; anchor: { getBoundingClientRect: () => DOMRect } };
// Section headings have no row menu. Keep the listener on this rail, and
// let Pi handle the overlay, keyboard navigation and outside dismissal.
export function BranchMenu({
	marker,
	model,
	bind,
}: {
	marker: RefObject<HTMLElement | null>;
	model: RailModel;
	bind: BindRail;
}) {
	const { t } = useMessages(groupMessages);
	const popup = usePopup();
	const folds = useGroupFolds();
	const [target, setTarget] = useState<Target>();
	const cancel = useRef<() => void>(undefined);
	const run = (button: HTMLButtonElement, expand: boolean) => {
		const tree = branchOf(button);
		if (!tree || !browseOf(marker.current, model.root)?.contains(tree)) return;
		cancel.current?.();
		if (expand) cancel.current = expandTree(tree, model);
		else collapseTree(tree, model, folds?.collapse);
	};
	useCommand(collapseAll, () => {
		cancel.current?.();
		collapseSidebar(marker.current, model, folds?.collapse);
	});
	useLayoutEffect(() => {
		const browse = browseOf(marker.current, model.root);
		if (!browse) return;
		return bind((row) => {
			const button = rowButton(browse, row, model);
			if (button) return (expand) => run(button, expand);
		});
	});
	const { onOpenChange } = popup;
	useLayoutEffect(() => {
		const browse = browseOf(marker.current, model.root);
		if (!browse) return;
		const context = (event: MouseEvent) => {
			if (event.defaultPrevented || !(event.target instanceof Element)) return;
			const button = event.target.closest<HTMLButtonElement>(heading);
			if (!button || !browse.contains(button)) return;
			event.preventDefault();
			const { clientX: x, clientY: y } = event;
			setTarget({ button, anchor: x || y ? { getBoundingClientRect: () => new DOMRect(x, y) } : button });
			onOpenChange(true, { event });
		};
		const stop = () => {
			cancel.current?.();
			cancel.current = undefined;
		};
		browse.addEventListener("contextmenu", context);
		browse.addEventListener("pointerdown", stop, true);
		browse.addEventListener("keydown", stop, true);
		return () => {
			stop();
			browse.removeEventListener("contextmenu", context);
			browse.removeEventListener("pointerdown", stop, true);
			browse.removeEventListener("keydown", stop, true);
		};
	}, [marker, model.root, onOpenChange]);
	return (
		<Menu.Root
			popup={popup}
			onOpenChangeComplete={(open) => {
				if (!open) setTarget(undefined);
			}}
		>
			<Menu.Portal>
				<Menu.Positioner anchor={target?.anchor} align="start">
					<Menu.Popup
						data-tuning-branch-menu=""
						finalFocus={(type) => (type === "keyboard" ? target?.button : false)}
					>
						{branchItems.map(({ id, label, icon: Icon, expand }) => (
							<Menu.Item
								key={id}
								data-tuning-action={id}
								icon={<Icon />}
								onClick={() => target && run(target.button, expand)}
							>
								{t(label)}
							</Menu.Item>
						))}
					</Menu.Popup>
				</Menu.Positioner>
			</Menu.Portal>
		</Menu.Root>
	);
}
