# Tuning

[Français](README.fr.md)

Personalize Pi Roam on this device. Open **your name → Your preferences → Tuning**. Settings apply immediately. Use the tabs at the top or the section menu on a small screen.

[![View the Tuning settings panel: Lavender theme, accent colors and corner rounding.](docs/screenshots/settings-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/settings-en.png)

## Appearance

**Theme**: browse four collections or choose **All themes** to compare all 20. Browsing doesn’t change your theme. Select a thumbnail to apply it. When you reopen the panel, it shows the collection containing your current theme.

| Collection | Themes |
| --- | --- |
| Classics | Pi Roam, Graphite, Midnight, Nord, OLED |
| Nature | Forest, Matcha, Lagoon, Ocean, Glacier |
| Warm tones | Coffee, Honey, Dune, Terracotta, Cherry |
| Creative | Sakura, Lavender, Synthwave, Neon, Terminal |

All themes follow Pi’s light or dark mode. OLED uses a black canvas in dark mode.

- **Accent color**: pick one of eight colors for links, focus and selected controls. Your choice stays active when you switch themes. Select **Use theme color** to match the thumbnails. Folder colors stay independent.
- **Corner rounding**: the four thumbnails preview how buttons will look. Choose **Pi Roam** (original style), **Square**, **Soft** or **Rounded**. This affects buttons, input fields, menus, selected sidebar rows and your message bubbles. Switches and elements with their own styles keep their shape.
- **Reduce motion** shortens movement transitions without hiding activity indicators.

## Typography

Preview your choices on sample text. Choose the font for plugin README files, changelogs and help topics. **Interface** is the default; **Pi Roam** restores the original typography. System, serif and monospace fonts are also available. Code keeps its own font.

With Coding enabled, set separate fonts and sizes for conversation messages and sidebar labels. The composer, other documents and Pi’s text size preference are unchanged.

## Conversations

- **Tint my messages**: distinguish your messages from replies using the accent color.
- **Conversation width** (desktop): choose **Narrow**, **Default**, **Wide** or **Full width**. The conversation and composer share the available space in their pane. **Default** leaves Pi’s width untouched.

## Sidebar

- **Highlight the current conversation**: add an accent stripe and a tinted background to its row.
- **Keep the sidebar in all apps** (owners, desktop): jump between Home, Tasks, Agent activity, Plugins, standalone resources and settings with Coding’s sidebar on the left. Resize or collapse it manually and jump back to a session. Coding keeps the width and collapse state. Turning this off restores each app’s layout without hiding Coding’s own sidebar. The former Plugins switch keeps your choice and is also in **Global settings → This Pi**.
- **Project folders**: open **… → Customize folder…** on a project or pick one in Tuning. Choose from 31 colors, 32 icons that take the folder color and 240 emoji, or keep the default folder. Browse 11 categories or search by English or French name, with or without accents. Arrow keys move through the grid; Enter or Space selects an item. Reset one folder or turn off the whole feature without losing your choices. Nothing renames the project or changes what other people see.

## Shortcuts

- **Command menu** (owners): press **⌘K** or **Ctrl+K**. Search by plugin name, original title or ID (for example `edikabe.tasks`), or type **My plugins** to browse the list. This works independently of the dock. Turn off **Show my plugins in the command menu** to remove these commands.
- **Shortcut dock** (desktop): use the gear above the folders to select a source (Global or a project) and add an app or a resource with a view. Reorder or remove up to eight shortcuts. A missing resource disappears from the dock but stays removable in Tuning. An empty list stays empty. Turning the dock off keeps the list.

The dock starts on for owners only, with Tasks, Agent activity and Plugins when available. In a session, Tasks and Agent activity open in their registered side panes; elsewhere they open as full apps. Plugins is owner-only. The dock, width and extra sidebar are inactive below 48rem.

The command menu follows active plugins in **Yours**, including installed plugins but not built-ins. Tuning opens its preferences. Other entries open a listed app (with the same session panes as the dock), a visible resource in the current workspace or inherited from above, or an accessible workspace container. If there are multiple destinations, choose one in the menu. If there are none, the plugin’s details open instead. No resources are created.

## Tuning Assistant

Try asking in a conversation: **“Suggest the Lagoon theme, a wider conversation and a violet network icon for my Homelab folder.”** The agent can look up themes, folder colors and icons, then post a suggestion. It cannot apply it.

[![Preview of a suggestion with Lagoon, a wider conversation and a violet network icon selected. Corner rounding is unchecked.](docs/screenshots/assistant-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-en.png)

1. Compare your current settings with the proposed ones. Uncheck any changes you don’t want. Each folder has its own row; a shortcut list is replaced as a whole.
2. **Preview** tries the checked changes without saving. Change the selection live, **End preview** or **Dismiss**. Only one preview can run on a page. It ends when the card leaves the page.
3. **Apply** saves only the checked changes for you in this browser. **Undo** is available on that card until it closes or an affected settings record changes. Reloading recomputes the comparison, not the decision.

In **Tuning → Assistant**, appearance and typography, folders, conversations and sidebar suggestions start enabled. Shortcuts, the command menu and resets require opt-in. A suggested reset lists individual changes, respects those limits and never changes Assistant permissions. Only accessible targets and controls are offered. The usual owner and desktop restrictions still apply.

**Shared conversations:** everyone with access can see the proposal, including any IDs supplied in the tool call. Use a private conversation for sensitive suggestions. Each reader’s browser computes its own comparison. Tuning never sends current preferences, checkboxes, previews or decisions to the agent or other readers.

The workspace’s agent tool settings control `list_themes`, `list_colors`, `list_icons` and `propose` separately from your local permissions. One proposal can include up to ten project folders or eight shortcuts, within 1,024 JSON characters. Split larger requests. The tool’s response reports only whether the proposal was valid, not what you chose.

## Reset and upgrade

In Appearance or Typography, **Restore appearance defaults** resets themes, typography, corners, motion and both highlights only. **Reset all Tuning settings** also resets your folder choices, shortcuts, command menu, conversation width, sidebar preferences and local Assistant permissions. Both actions require confirmation. Upgrading from 0.5.0 or 0.6.0 preserves your existing preferences.

**Upgrading from 0.4.0:** to avoid an error when the old version shuts down, close Pi Roam pages before applying, then reopen them. If a page was open, refresh it after the update. Version 0.5.0 fixes this for future hot reloads.

## Compatibility and privacy

Tested with Pi Roam 1.12.0. Requires Chrome, Harness and Transcript (`pi.chrome`, `pi.harness`, `pi.transcript`). The server manages Pi’s standard tool switches. The worker serves the catalogs and proposals, not a settings profile. The browser keeps versioned preferences per person, including the original 0.1.0 sidebar choice. Shortcuts store IDs rather than names, URLs or permissions. Pi resolves access and navigation. Disable **Tuning** in Plugins to remove all effects.

Appearance follows Pi’s design tokens and scoped page markers, without downloading fonts or changing the native theme preference. The panel, folder controls and dock use Pi’s preferences and Coding rail extension points. The width setting targets Coding’s transcript and start layout. Pi doesn’t expose a self-contained sidebar: a page hold renders the rail next to the original main area via a React portal. Coding keeps its own sidebar, and apps that control their own chrome (such as the guided tour) stay untouched. A local, sessionless message route avoids mounting a second composer and never enters the address bar. No core edits or click interception. If Coding is off or expected layout markers are missing, the extra sidebar stays out of the way. Appearance and documentation settings do not require Coding. Retest after Pi updates.

## Local development

Run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run test:page` in this folder. The browser suite uses a temporary Pi and Chrome/Chromium (`CHROMIUM_BIN` if needed). Optionally set `TUNING_COMPANIONS` to a directory containing trusted `tasks/` and `agents-activity/` source snapshots without development dependencies to test the two side panes. Set `TUNING_PREVIOUS` to a trusted earlier version to test the web-only upgrade with existing preferences. Test snapshots omit the development npm files. In the actual checkout, run `npm install --ignore-scripts` and use **Apply** after a `package.json` change; first check the list of pending plugins. To install the local folder, use **Plugins → Add plugin**.

Edikabe · MIT
