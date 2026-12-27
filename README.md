# Tuning

[Français](README.fr.md)

Personalize Pi Roam on this device. Open **your name → Your preferences → Tuning**. Settings apply immediately. Select **Restore defaults** and confirm to reset Tuning only.

## What you can change

- **Sidebar in Plugins** (owners, desktop): keep Coding’s sidebar while browsing the plugin list or a plugin’s details. Resize or collapse it and jump back to a session. Coding manages the width and folded projects. Scrolling can reset when switching apps. The same switch is still in **Global settings → This Pi**.
- **Project folders**: open **… → Customize folder…** on a project or pick one in Tuning. Choose a color, an icon, or both. Reset one folder or turn off the whole feature without losing your choices. Nothing renames the project or changes what other people see.
- **Conversation width** (desktop): choose **Narrow**, **Default**, **Wide** or **Full width**. The conversation and composer share the available space in their pane. **Default** leaves Pi’s width untouched.
- **Shortcut dock** (desktop): use the gear above the folders to select a source (Global or a project) and add an app or a resource with a view. Reorder or remove up to eight shortcuts. A missing resource disappears from the dock but stays removable in Tuning. An empty list stays empty. Turning the dock off keeps the list.

The dock starts on for owners only, with Tasks, Agent activity and Plugins when available. In a session, Tasks and Agent activity open in their registered side panes; elsewhere they open as full apps. Plugins is owner-only. The dock, width and sidebar-in-Plugins changes are inactive below 48rem.

## Compatibility and privacy

Tested with Pi Roam 1.12.0. Web only: no server, worker or agent tools. The browser keeps versioned preferences per person, including the original 0.1.0 sidebar choice. Shortcuts store IDs rather than names, URLs or permissions. Pi resolves access and navigation. Disable **Tuning** in Plugins to remove all effects.

The panel, folder controls and dock use Pi’s preferences and Coding rail extension points. The width setting targets Coding’s transcript and start layout. Pi doesn’t expose a self-contained sidebar: a page hold renders Coding alongside Plugins via a React portal. A local, sessionless message route avoids mounting a second composer and never enters the address bar. No core edits or click interception. If Coding is off or expected layout markers are missing, Plugins keeps its native layout. Retest after Pi updates.

## Local development

Run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run test:page` in this folder. The browser suite uses a temporary Pi and Chrome/Chromium (`CHROMIUM_BIN` if needed). Optionally set `TUNING_COMPANIONS` to a directory containing trusted `tasks/` and `agents-activity/` source snapshots without development dependencies to test the two side panes. Set `TUNING_PREVIOUS` to a trusted 0.1.0 snapshot to test the upgrade using **Check again**. To install the local folder, use **Plugins → Add plugin**.

Edikabe · MIT
