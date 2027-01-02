# Link actions v1

[Français](link-actions.fr.md) · [Guide](user-guide.md#terminal-and-links)

Tuning owns one optional context menu. It does not replace Pi’s pane layout or require another plugin. Plugins keep their standalone behavior and listen on their own pane or session. No shared package is needed.

1. On a bubbling `edikabe.tuning.link-actions.v1` CustomEvent from an eligible anchor, verify the target, scope, URL, permissions and live resource. Answer synchronously via `event.detail.add({id, group, label, token, icon, run})` only if `add` is callable. Do not open anything during collection.
2. Use a unique dotted ID such as `example.viewer.open`, a translated plain-text label, group `handler` or `placement`, and a zero-argument `run` callback. Optional `icon` names: `bolt`, `island`, `right`, `bottom`. Use an opaque string `token` when resource identity matters. Duplicate IDs are ignored. Tuning rechecks the anchor and collects again before activation. Only a fresh match on ID, group and token can run. Revalidate again after any asynchronous work. Do not retain the event or persist URLs.
3. For automatic resource routing, ask the anchor with `link.dispatchEvent(new CustomEvent("edikabe.tuning.link-preference.v1", { bubbles: true, cancelable: true }))`. If false, leave the original click untouched. Ignore clicks marked `edikabeTuningNativeV1 === true` (Open normally) and events already prevented, including context menus. Never treat these DOM messages as authorization.

For the isolated settings round trip, point `TUNING_LINK_PREVIOUS` at the trusted baseline checkout and run `npm run test:page` with Chrome available. The test only swaps temporary copies.
