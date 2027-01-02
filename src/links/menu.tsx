import {
	AppsIcon,
	BoltIcon,
	createPortal,
	LinkIcon,
	Menu,
	OpenInNewIcon,
	PublicIcon,
	useMessages,
	usePageSlot,
	usePopup,
	ViewAgendaIcon,
	ViewColumn2Icon,
} from "@earendil-works/pi-roam/v1/web";
import { useEffect, useLayoutEffect, useState } from "react";
import { messages } from "../messages.ts";
import { address, type Choice, choices, eligible, normal, preferenceEvent, resolve } from "./actions.ts";
import styles from "./notice.module.css";
import { linkMenu, preferHandlers, showActions } from "./settings.ts";

function glyph(name?: string) {
	switch (name) {
		case "bolt":
			return <BoltIcon />;
		case "island":
			return <AppsIcon />;
		case "right":
			return <ViewColumn2Icon />;
		case "bottom":
			return <ViewAgendaIcon />;
		default:
			return <LinkIcon />;
	}
}
type Target = {
	language: string | undefined;
	link: HTMLAnchorElement;
	href: string;
	anchor: { getBoundingClientRect: () => DOMRect };
	items: Choice[];
};
type Notice = "linkCopied" | "copyFailed" | "linkStale";
export function LinkWatcher() {
	const [enabled] = usePageSlot(linkMenu);
	const [prefer] = usePageSlot(preferHandlers);
	const [show] = usePageSlot(showActions);
	useLayoutEffect(() => {
		if (prefer) return;
		const skip = (event: Event) => event.preventDefault();
		document.addEventListener(preferenceEvent, skip, true);
		return () => document.removeEventListener(preferenceEvent, skip, true);
	}, [prefer]);
	return enabled ? <LinkMenu key={String(show)} show={show} /> : null;
}
function LinkMenu({ show }: { show: boolean }) {
	const { t, locale } = useMessages(messages);
	const popup = usePopup();
	const { onOpenChange } = popup;
	const [target, setTarget] = useState<Target>();
	const [notice, notify] = useState<{ key: Notice }>();
	useEffect(() => {
		if (!notice) return;
		const id = setTimeout(() => notify(undefined), 3000);
		return () => clearTimeout(id);
	}, [notice]);
	useLayoutEffect(() => {
		function context(e: MouseEvent) {
			if (!eligible(e) || !(e.target instanceof Element)) return;
			const link = e.target.closest("a[href]");
			if (!(link instanceof HTMLAnchorElement)) return;
			const href = address(link);
			if (!href) return;
			const items = show ? choices(link) : [];
			const { clientX: x, clientY: y } = e;
			e.preventDefault();
			setTarget({
				language: locale,
				link,
				href,
				items,
				anchor: x || y ? { getBoundingClientRect: () => new DOMRect(x, y) } : link,
			});
			onOpenChange(true, { event: e });
		}
		document.addEventListener("contextmenu", context, true);
		return () => document.removeEventListener("contextmenu", context, true);
	}, [locale, onOpenChange, show]);
	// Keep optional labels in the reader's current language without retaining a plugin closure.
	useLayoutEffect(() => {
		if (!show || !target || target.language === locale) return;
		const items = choices(target.link);
		const translated = target.items.map(
			(item) => items.find((x) => x.id === item.id && x.token === item.token && x.group === item.group) ?? item,
		);
		setTarget({ ...target, language: locale, items: translated });
	}, [locale, show, target]);
	function valid(current: Target) {
		if (address(current.link) === current.href) return true;
		notify({ key: "linkStale" });
		return false;
	}
	async function copy(current: Target) {
		if (!valid(current)) return;
		try {
			await navigator.clipboard.writeText(current.href);
			notify({ key: "linkCopied" });
		} catch {
			notify({ key: "copyFailed" });
		}
	}
	function group(current: Target, kind: Choice["group"]) {
		const items = current.items.filter((i) => i.group === kind);
		if (!items.length) return null;
		return (
			<>
				{kind === "placement" && <Menu.Separator />}
				{items.map((item) => (
					<Menu.Item
						key={item.id}
						icon={glyph(item.icon)}
						data-link-choice={item.id}
						onClick={() => {
							if (!valid(current)) return;
							const fresh = resolve(current.link, item);
							if (!fresh) {
								notify({ key: "linkStale" });
								return;
							}
							fresh.run();
						}}
					>
						{item.label}
					</Menu.Item>
				))}
			</>
		);
	}
	return (
		<>
			<Menu.Root
				popup={popup}
				onOpenChangeComplete={(open) => {
					if (!open) setTarget(undefined);
				}}
			>
				{target && (
					<Menu.Portal>
						<Menu.Positioner anchor={target.anchor} align="start" sideOffset={3}>
							<Menu.Popup
								data-tuning-links=""
								aria-label={t("linkSection")}
								finalFocus={(type) => (type === "keyboard" ? target.link : false)}
							>
								{group(target, "handler")}
								<Menu.Item
									icon={<PublicIcon />}
									data-link-choice="normal"
									onClick={() => {
										if (valid(target)) normal(target.link);
									}}
								>
									{t("linkNormal")}
								</Menu.Item>
								<Menu.LinkItem
									closeOnClick
									icon={<OpenInNewIcon />}
									data-link-choice="browser"
									href={target.href}
									target="_blank"
									rel="noopener noreferrer"
									onClick={(e) => {
										if (!valid(target)) e.preventDefault();
									}}
								>
									{t("linkBrowser")}
								</Menu.LinkItem>
								{group(target, "placement")}
								<Menu.Separator />
								<Menu.Item icon={<LinkIcon />} data-link-choice="copy" onClick={() => void copy(target)}>
									{t("linkCopy")}
								</Menu.Item>
							</Menu.Popup>
						</Menu.Positioner>
					</Menu.Portal>
				)}
			</Menu.Root>
			{notice &&
				createPortal(
					<output className={styles.notice} data-tuning-link-notice="">
						{t(notice.key)}
					</output>,
					document.body,
				)}
		</>
	);
}
