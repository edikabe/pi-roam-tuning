# Tuning

[Français](README.fr.md)

Keep the Coding sidebar next to **Plugins**. Browse the plugin list and details, then select a session on the left. Resize or collapse the sidebar as usual. The width, folded folders and compact mode are Coding's own settings. The scroll position can reset when switching apps.

## Use

Enabled by default for owners on desktop. To switch it off just for this device, open **Global settings → This Pi → Keep the sidebar in Plugins**. To remove the entire customization, disable **Tuning** in Plugins. Nothing changes in phone layouts (under 48rem).

## Compatibility

Tested with Pi Roam 1.12.0. Web only: no server or worker, no agent tools. Tuning stores one on/off choice per user on the device. It does not patch Pi Roam, intercept clicks or replace the Plugins page.

Pi Roam has no standalone sidebar component with its own data. A page hold renders Coding alongside Plugins via a React portal. A local, sessionless message route keeps Coding's main area empty without mounting a composer. That placeholder never goes into the address bar. Only the sidebar is displayed. The integration depends on the frame layout and Coding's routing. If Coding is absent or expected markers are missing, the native Plugins page stays available. Retest after Pi Roam updates.

## Local development

Run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run test:page` in this folder. The browser suite uses a temporary Pi and Chrome/Chromium (`CHROMIUM_BIN` if needed). Install the folder as a local plugin source in **Plugins → Add plugin**.

Edikabe · MIT
