// A synchronous, link-scoped request. Plugins answer only for the pane and
// resource they control; no URL registry, shared package or stored callbacks.
export type Action = {
	id: string;
	group: "handler" | "placement";
	label: string;
	token?: string;
	icon?: string;
	run: () => void;
};
export type Choice = Omit<Action, "run">;
export const preferenceEvent = "edikabe.tuning.link-preference.v1";
export const actionsEvent = "edikabe.tuning.link-actions.v1";
export function destination(raw: string | null, origin: string) {
	if (!raw || !/^https?:\/\//i.test(raw.trim())) return;
	const url = URL.parse(raw);
	if (url && url.origin !== origin && !url.username && !url.password) return url.href;
}
export function eligible(e: Pick<MouseEvent, "defaultPrevented" | "cancelable" | "altKey" | "metaKey" | "shiftKey">) {
	return e.cancelable && !e.defaultPrevented && !e.altKey && !e.metaKey && !e.shiftKey;
}
export function address(link: HTMLAnchorElement) {
	if (
		!link.isConnected ||
		link.isContentEditable ||
		!link.closest("[data-coding-session] [data-coding-area]") ||
		link.closest("[inert],[data-coding-strip-kept]") ||
		link.matches("[download],[role=button],[data-prism-external],[data-vite-project]") ||
		(link.target && !/^_(blank|self)$/i.test(link.target))
	)
		return;
	const href = destination(link.getAttribute("href"), location.origin);
	if (href === link.href) return href;
}
export function collect(link: EventTarget) {
	const actions = new Map<string, Action | null>();
	let active = true;
	function add(item: Action) {
		if (
			!active ||
			!item ||
			typeof item.id !== "string" ||
			!/^[-a-z0-9_]+(?:\.[-a-z0-9_]+)+$/i.test(item.id) ||
			typeof item.label !== "string" ||
			!item.label.trim() ||
			typeof item.run !== "function" ||
			(item.group !== "handler" && item.group !== "placement") ||
			(item.token !== undefined && typeof item.token !== "string")
		)
			return;
		// Never pick a winner when two contributors claim the same identifier.
		actions.set(item.id, actions.has(item.id) ? null : { ...item });
	}
	link.dispatchEvent(new CustomEvent(actionsEvent, { bubbles: true, detail: { add } }));
	active = false;
	return [...actions.values()].filter((item): item is Action => item !== null);
}
export function choices(link: EventTarget): Choice[] {
	return collect(link).map(({ id, group, label, token, icon }) => ({
		id,
		group,
		label,
		...(token !== undefined ? { token } : {}),
		...(typeof icon === "string" ? { icon } : {}),
	}));
}
export function resolve(link: EventTarget, choice: Choice) {
	return collect(link).find(
		(item) => item.id === choice.id && item.group === choice.group && item.token === choice.token,
	);
}
export function normal(link: EventTarget) {
	const click = new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, view: window, button: 0 });
	Object.defineProperty(click, "edikabeTuningNativeV1", { value: true });
	link.dispatchEvent(click);
}
