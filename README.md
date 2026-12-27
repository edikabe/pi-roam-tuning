# Tuning

[Français](README.fr.md)

Personalize Pi Roam on this device. Open **your name → Your preferences → Tuning**. Settings apply immediately. Select **Restore defaults** and confirm to reset Tuning only.

## What you can change

- **Keep the sidebar in all apps** (owners, desktop): jump between Home, Tasks, Agent activity, Plugins, standalone resources and settings with Coding’s sidebar on the left. Resize or collapse it manually and jump back to a session. Coding keeps the width and collapse state. Turning this off restores each app’s layout without hiding Coding’s own sidebar. The former Plugins switch keeps your choice and is also in **Global settings → This Pi**.
- **Project folders**: open **… → Customize folder…** on a project or pick one in Tuning. Choose from 31 colors, 32 icons that take the folder color and 240 emoji, or keep the default folder. Browse 11 categories or search by English or French name, with or without accents. Arrow keys move through the grid; Enter or Space selects an item. Reset one folder or turn off the whole feature without losing your choices. Nothing renames the project or changes what other people see.
- **Conversation width** (desktop): choose **Narrow**, **Default**, **Wide** or **Full width**. The conversation and composer share the available space in their pane. **Default** leaves Pi’s width untouched.
- **Command menu** (owners): press **⌘K** or **Ctrl+K**. Search by plugin name, original title or ID (for example `edikabe.tasks`), or type **My plugins** to browse the list. This works independently of the dock. Turn off **Show my plugins in the command menu** to remove these commands.
- **Shortcut dock** (desktop): use the gear above the folders to select a source (Global or a project) and add an app or a resource with a view. Reorder or remove up to eight shortcuts. A missing resource disappears from the dock but stays removable in Tuning. An empty list stays empty. Turning the dock off keeps the list.

The dock starts on for owners only, with Tasks, Agent activity and Plugins when available. In a session, Tasks and Agent activity open in their registered side panes; elsewhere they open as full apps. Plugins is owner-only. The dock, width and extra sidebar are inactive below 48rem.

The command menu follows active plugins in **Yours**, including installed plugins but not built-ins. Tuning opens its preferences. Other entries open a listed app (with the same session panes as the dock), a visible resource in the current workspace or inherited from above, or an accessible workspace container. If there are multiple destinations, choose one in the menu. If there are none, the plugin’s details open instead. No resources are created.

**Upgrading from 0.4.0:** to avoid an error when the old version shuts down, close Pi Roam pages before applying, then reopen them. If a page was open, refresh it after the update. Version 0.5.0 fixes this for future hot reloads.

## Compatibility and privacy

Tested with Pi Roam 1.12.0. Web only: no server, worker or agent tools. The browser keeps versioned preferences per person, including the original 0.1.0 sidebar choice. Shortcuts store IDs rather than names, URLs or permissions. Pi resolves access and navigation. Disable **Tuning** in Plugins to remove all effects.

The panel, folder controls and dock use Pi’s preferences and Coding rail extension points. The width setting targets Coding’s transcript and start layout. Pi doesn’t expose a self-contained sidebar: a page hold renders the rail next to the original main area via a React portal. Coding keeps its own sidebar, and apps that control their own chrome (such as the guided tour) stay untouched. A local, sessionless message route avoids mounting a second composer and never enters the address bar. No core edits or click interception. If Coding is off or expected layout markers are missing, each app keeps its native layout. Retest after Pi updates.

## Local development

Run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run test:page` in this folder. The browser suite uses a temporary Pi and Chrome/Chromium (`CHROMIUM_BIN` if needed). Optionally set `TUNING_COMPANIONS` to a directory containing trusted `tasks/` and `agents-activity/` source snapshots without development dependencies to test the two side panes. Set `TUNING_PREVIOUS` to a trusted earlier version to test the web-only upgrade with existing preferences. Test snapshots omit the development npm files. In the actual checkout, run `npm install --ignore-scripts` and use **Apply** after a `package.json` change; first check the list of pending plugins. To install the local folder, use **Plugins → Add plugin**.

Edikabe · MIT
