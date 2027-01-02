# Tuning

[Français](README.fr.md) · [More Pi Roam plugins](https://edikabe.github.io/pi-roam-plugins/) · [Roadmap](https://github.com/edikabe/pi-roam-tuning/blob/main/ROADMAP.md)

Tuning customizes Pi Roam’s appearance, conversation reading, sidebar and shortcuts. Settings are personal.

[Illustrated user guide](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/user-guide.md) · Also available under **User guide** at the bottom of the plugin’s details page.

Open **your name → Your preferences → Tuning**. Use the tabs or the section menu on a small screen. Your settings stay in this browser unless you start sync for your Pi account.

On first use, only categories and search appear. **By section** opens the selected settings directly. This browser remembers your last section without syncing it. Use the chevron beside the title or **Back to categories** at the bottom of the panel to switch sections or browse **By goal**. With Pulse active, try “badge” or **By goal → Spot unread items**. Select a result to highlight the control without changing it. If a setting depends on another, start with the indicated prerequisite. **Back to results** keeps your search.

In **Appearance**, **Typography**, **Conversations** and **Sidebar**, open individual groups or choose **Expand all**. **Collapse all** affects only the current section. This browser remembers open groups. The search field beside the title searches all of Tuning, showing the current section first. In either search field, ↑ and ↓ move through results without leaving the field. Enter opens the selected result (or the first by default) and Escape clears the search. Search opens the relevant group without closing others. For Pulse, go to **Sidebar → Unread and activity**.

**Jump to** · [Appearance](#appearance) · [Typography](#typography) · [Conversations](#conversations) · [Sidebar](#sidebar) · [Shortcuts](#shortcuts) · [Tweaks](#tweaks) · [Assistant](#tuning-assistant) · [Sync](#sync-across-devices) · [Reset](#reset-and-upgrade)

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

- **Accent color**: pick one of eight colors for links, focus and selected controls. Your choice stays active when you switch themes. Select **Use theme color** to match the thumbnails. Folder and space colors stay independent.
- **Corner rounding**: the four thumbnails preview how buttons will look. Choose **Pi Roam** (original style), **Square**, **Soft** or **Rounded**. This affects buttons, input fields, menus, selected sidebar rows and your message bubbles. Switches and elements with their own styles keep their shape.
- **Reduce motion** shortens movement transitions without hiding activity indicators.

## Typography

Preview your choices on sample text. Choose the font for plugin README files, changelogs and help topics. **Interface** is the default; **Pi Roam** restores the original typography. System, serif and monospace fonts are also available. Code keeps its own font.

With Coding enabled, set separate fonts and sizes for conversation messages and sidebar labels. The composer, other documents and Pi’s text size preference are unchanged.

## Conversations

- **Tint my messages**: distinguish your messages from replies using the accent color.
- **Conversation width** (desktop): choose **Narrow**, **Default**, **Wide** or **Full width**. The conversation and composer share the available space in their pane. **Default** leaves Pi’s width untouched.

### Reading and navigation

In **Tuning → Conversations → Reading and navigation**, enable **Question index**, try the title in the sample conversation, then choose **Apply reading settings**. Pi’s native view remains the default.

Select the conversation title **⌄** to open the index. Search by typing a few words, then select a question or press **Enter** for the first match. The index closes and Pi jumps to that message in the full thread, keeping your draft. Press **Escape** or click outside to dismiss it without moving. The title still works with breadcrumbs off.

The index lists messages people sent to the agent, not chat between people, tool output or agent reports. Choose **Load earlier questions** to search further back. If a conversation is no longer readable, its index is discarded.

With **Question index** on, enable **Message bookmarks** and apply. Select the bookmark beside a question or next to Copy and Quote under a finished answer. Select it again to remove it. Open the conversation title to see **Bookmarks** above the questions. Each excerpt is labeled **Question** or **Answer**. Search both lists together or select an excerpt to jump to that exact message, even on an earlier page. Fold the section to see more questions; it disappears when empty.

Turning bookmarks off hides them without deleting them. Tuning saves only session, conversation and entry IDs and the message type, locally or in your private profile if sync is on. Excerpts are read when you open the menu, using your current access.

**Keep reading position** helps prevent jumps when earlier messages load or the message box grows. Enable it under **Conversations** and apply. It is off by default, stays on this device and does not require the index. Use the down arrow to follow the latest messages again.

**Remember reading position** works without the index and is off by default. Turn it on and apply, scroll partway through a long answer, then reopen the conversation. With sync on, open it on another device signed in to the same Pi account. Tuning uses the message and the fraction already scrolled through, so the passage may differ slightly when the text wraps differently. A conversation already open on another screen stays put.

Scroll to the end to follow the latest messages again. Direct links, bookmarks and Pi’s Back navigation take priority. If the saved row is unavailable, the native thread stays usable. Tuning keeps up to 100 positions in this browser or in your private synced profile: just session, conversation and entry IDs and progress. Turning the option off pauses saving and restoring without deleting positions.

Three other options work independently of the index:

- **Breadcrumbs**: follow Pi’s path from Global to the conversation. Only accessible places are links.
- **Message timestamps**: keep Pi’s display, choose **Always**, or use **On demand** to see a time on hover, keyboard focus or tap.
- **Zen mode**: fold settled activity. Open **Technical details** on a row or switch off Zen in settings to restore the full view. Requests and ongoing activity stay accessible.

Tuning does not save excerpts or searches. It uses Pi’s own transcript; if another plugin already replaces that view, Tuning leaves it alone.

## Sidebar

**Pin sidebar actions** and **Pin the shortcut dock** are on by default in this browser. Turn either off to let that row scroll with the list. On desktop, the dock includes its settings button. Pulse scrolls with the conversations. If the window is too short, the sidebar returns to normal scrolling.

Under **Sidebar → Unread and activity**, turn on **Project and space activity** in this browser. Each ancestor shows the native working indicator until the last accessible session stops, even when collapsed. The indicator aligns with session marks on the right. When Tempo is enabled, it automatically follows Tempo’s sidebar animation. Pulse is optional; unread counts stay separate.

**Hide locks on conversations, projects and spaces** is off by default. Turn it on to hide these icons in this browser only. Sharing and permissions stay the same.

With project counts available in Pulse, turn on **Pulse unread badges**. Choose **Count** or **Dot**, the theme color or one of 31 colors, and **Before the name**, **After the name** or **End of row** (default, aligned with unread session dots). The preview uses an example. Projects and spaces update immediately. Turn the switch off to restore Pulse’s own display. Choices stay in this browser even with sync on. Pulse still handles counting, read marks and the reading delay.

Enable **Manual unread markers**, then choose **Mark as unread** from a conversation’s ⋯ menu. A dot and bold title mark the conversation until you reopen it or choose **Remove unread marker**. This option and the last 500 markers stay in this browser even with sync enabled. They do not change Pi notifications or your reading position.

- **Current conversation**: add an accent stripe and a tinted background to its row.
- **Keep the sidebar in all apps** (owners, desktop): jump between Home, [Tasks](https://github.com/edikabe/pi-roam-tasks), [Agent activity](https://github.com/edikabe/pi-roam-agents-activity), Plugins, standalone resources and settings with Coding’s sidebar on the left. Resize or collapse it manually and jump back to a session. Coding keeps the width and collapse state. Turning this off restores each app’s layout without hiding Coding’s own sidebar. The former Plugins switch keeps your choice and is also in **Global settings → This Pi**.
- **Project folders**: open **… → Customize folder…** on a project or pick one in Tuning.
- **Spaces and subspaces**: if you use the optional [Spaces](#spaces) plugin (`edikabe.spaces`), open **… → Customize space…**. In Tuning, look for **Space ·** followed by the path. **Reset this space’s style** restores the original icon without changing its subspaces.

Both use the same palette: 31 colors, 32 tintable icons and 241 emoji. Browse 11 categories or search by English or French name, with or without accents. Arrow keys move through the grid; Enter or Space selects an item. Keep the original icon with just a tint, or turn off styling without losing your choices. Your choices never rename a folder or space or change what other people see.

### Spaces

The optional **Spaces** plugin groups conversations without creating a folder on disk. In Coding, choose **New → ⋯ → New Space**. To create a subspace, use the parent space’s add menu.

Spaces manages the structure. Tuning only changes colors and icons. Check access and inheritance before moving a conversation. [Customize a space](docs/user-guide.md#folders-and-spaces).

### Expand or collapse one branch

In either layout, right-click a folder, a conversation with a chevron or a collapsible heading. **Collapse all** closes that node and its open descendants. **Expand all** opens the branch as Pi loads its contents, including Resources and Inherited when shown. The other branches stay as they are. For example, right-click **Spaces** to expand every space or right-click **Studio** to expand just that space. On rows with a **⋯** menu, the same actions are available there, including on touchscreens.

### Collapse all in the sidebar

In Coding, press **⌘K** (or **Ctrl+K**) and choose **Collapse all in the sidebar**. In either layout, this folds the open branches and sections on screen, including nested resources, Archive and optional [Pulse](https://github.com/edikabe/pi-roam-pulse) groups. It keeps your current conversation and draft open. Running it again never expands anything.

To assign a key, hover over the command and choose **⋯ → Change keys… → +**, or find it under **Your preferences → Keyboard shortcuts → Tuning**. Pi manages this shortcut (`edikabe.tuning.collapse-all`); no key is assigned by default. Tuning’s grouped sections follow **Remember expanded and collapsed sections on this device**. Pi and Pulse keep their own fold behavior.

### Group by type

In **Tuning → Sidebar → Sidebar organization**, choose **Group by type** to try a sample layout. Drag sections or use the arrow buttons to reorder them. Choose which sections to show, whether to display counts, hide empty sections and remember folds, and whether to use the compact layout. Select **Apply layout** to save. **Cancel** discards the preview. To switch back, choose **Native** (the default) and apply.

- **Conversations** lists the conversations directly at the root. **Projects** and **Spaces** keep their own conversations and subfolders. In each folder, its resources come last in a collapsible **Resources** group. The top-level Resources section is for resources at the root. Pi’s resource switch still controls what’s visible. No item moves and no access changes.
- **Favorites**: choose **⋯ → Add to favorites** on a conversation, project, space or accessible local resource. Use **Remove from favorites** to remove only the shortcut. Pi’s own pinned conversations stay in their original section.
- **Recent** is off by default. When enabled it shows the last five distinct conversations viewed across folders in Coding. Turning it off clears the list. History and fold state stay in this browser, even with sync on. Favorites store IDs, not names or permissions.

Bold headings, left-hand chevrons and right-hand counts share the same columns across sections, including Archive and the optional Pulse plugin (`edikabe.pulse`). With title alignment on, the same conversation keeps its text column in Pulse, Favorites, Recent and Archive. Chevrons sit inside the row highlight.

- **Start with Resources and Inherited collapsed in projects and spaces** is on by default. It affects only sections you haven’t opened or closed yourself. For example, open Resources and leave Inherited closed: reopening that project restores those choices. Other folders and the root Resources section are independent. Uncheck the option to start both sections open instead. The default can sync; your choices stay in this browser. Turn off **Remember expanded and collapsed sections on this device** to forget them on reload.
- **Align project and space chevrons with conversation icons** puts the first visible arrow under the conversation icon column. Turn it off to line up the names instead.
- **Indent per level** changes the spacing between levels from 8 to 32 px in 1 px steps. Try 12 px to leave more room for long names. **Reset indentation** restores 16 px. The icon column stays the same width. Both settings follow your profile if sync is on.
- **Show counts** reserves room for at least two digits. Section counts cover their own items, not all descendants. The Archive count uses Pi’s list of items you can restore, even when collapsed. A `+` means more items are available than have been loaded. Tuning never requests extra pages to count them and shows no number when the list is unavailable.

Locks stay in a common column, even on projects without a time. Tuning measures the width of Pi’s localized times, leaving space between clipped titles, access marks and menus. Compact layout preserves touch targets. If another plugin already replaces Coding’s sidebar, Tuning leaves that view in place. Earlier v1 profiles load in Native mode without being rewritten.

### Icons and title alignment

These two switches in **Sidebar** start on for owners and off for other people. They sync independently. You can turn either one off to restore Pi’s behavior.

- **Keep folder and space chevrons visible**: with a mouse or trackpad, the chevron stays beside the icon, even when the pointer leaves the row. Click either to expand or collapse it.
- **Align conversation titles**: on desktops, tablets and phones, titles start in the same column with or without an emoji. A leading emoji occupies the icon column. Without one, the column stays empty in Native mode. In **Group by type**, **Show a speech bubble for titles without a leading emoji** is on by default. Turn it off in the layout preview to keep the space blank without shifting titles. Pinned conversations line up with conversations in Global. Titles, links and nesting stay intact.

On touchscreens without hover, grouped mode keeps folder icons beside their chevrons. Native mode does this when a space or customized folder is visible. Tap the chevron or icon to expand or collapse the row. When all resources are shown, conversation chevrons stay visible on touchscreens. With a pointer, they appear on hover, keyboard focus or while expanded.

## Shortcuts

- **Command menu** (owners): press **⌘K** or **Ctrl+K**. Search by plugin name, original title or ID (for example `edikabe.tasks`), or type **My plugins** to browse the list. This works independently of the dock. Turn off **Show my plugins in the command menu** to remove these commands. On desktop, the command menu stays vertically centered as you filter results. On phones, it still opens in a drawer.
- **Show dock apps in the title bar** (on by default in this browser): when the desktop dock is on, its apps also appear in the title bar or **⋯**. Agent activity and Routines keep their own session buttons. Resources stay in the sidebar.
- **Shortcut dock** (desktop): use the gear above the folders to select a source (Global or a project) and add an app or a resource with a view. Reorder or remove up to eight shortcuts. A missing resource disappears from the dock but stays removable in Tuning. An empty list stays empty. Turning the dock off keeps the list.

The dock starts on for owners only, with [Tasks](https://github.com/edikabe/pi-roam-tasks), [Agent activity](https://github.com/edikabe/pi-roam-agents-activity) and Plugins when available. In a session, Tasks and Agent activity open in their registered side panes; elsewhere they open as full apps. Plugins is owner-only. The dock, width and extra sidebar are inactive below 48rem.

The command menu follows active plugins in **Yours**, including installed plugins but not built-ins. Tuning opens its preferences. Other entries open a listed app (with the same session panes as the dock), a visible resource in the current workspace or inherited from above, or an accessible workspace container. If there are multiple destinations, choose one in the menu. If there are none, the plugin’s details open instead. No resources are created.

## Tweaks

- **Links** (this browser only): turn on **Enhanced link menu** for web links in Coding. Open normally, use the default browser or copy the link address. Compatible plugins can add actions without replacing the pane layout.
- **Terminal** (this browser only): optionally start a terminal when the pane opens empty. Closing the last terminal leaves the pane empty until reopened. A separate switch replaces the side list with horizontal tabs on wide screens. With one terminal, look for **+ New terminal** at the top left above the terminal if you have permission to create terminals. With multiple terminals, **+** stays to the left of the tabs. Turn off **Hide the tab for a single terminal** to always show its name.

## Tuning Assistant

Ask **“Find an icon for the Vite project.”** Tuning can suggest a catalog icon for a project or space without changing its name or the conversation title. Review the card before applying it.

Try asking in a conversation: **“Suggest the Lagoon theme, a wider conversation and a violet network icon for my Homelab folder.”** The agent can look up themes, colors and icons for folders and spaces, then post a suggestion. It cannot apply it.

[![Preview of a suggestion with Lagoon, a wider conversation and a violet network icon selected. Corner rounding is unchecked.](docs/screenshots/assistant-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-en.png)

1. Compare your current settings with the proposed ones. Uncheck any changes you don’t want. Each folder or space has its own row; a shortcut list is replaced as a whole.
2. **Preview** tries the checked changes without saving. Change the selection live, **End preview** or **Dismiss**. Only one preview can run on a page. It ends when the card leaves the page.
3. **Apply** saves only the checked changes. With sync on, applying and undoing update all your devices. **Undo** is available on that card until it closes or an affected settings record changes. Reloading recomputes the comparison, not the decision.

In **Tuning → Assistant**, appearance and typography, folders and spaces, conversations and sidebar suggestions start enabled. Shortcuts, the command menu and resets require opt-in. A suggested reset lists individual changes, respects those limits and never changes Assistant permissions. Reading, grouping, favorites, bookmarks, reading positions, terminal settings and sync are manual controls, not Assistant proposals. Only accessible targets and controls are offered. The usual owner and desktop restrictions still apply.

**Shared conversations:** everyone with access can see the proposal, including any IDs supplied in the tool call. Use a private conversation for sensitive suggestions. Each reader’s browser computes its own comparison. Tuning never sends current preferences, checkboxes, previews or decisions to the agent or other readers.

The workspace’s agent tool settings control `list_themes`, `list_colors`, `list_icons` and `propose` separately from your local permissions. One proposal can include up to ten folders and spaces combined (`folders`) or eight shortcuts, within 1,024 JSON characters. Split larger requests. The tool’s response reports only whether the proposal was valid, not what you chose.

## Sync across devices

1. On the device you already customized, open **Tuning → Sync** in the **same browser and profile**. Check your settings before continuing. If you see only the defaults, check the Pi address and browser profile. A fresh browser cannot start sync with the defaults.
2. Choose **Start sync from this browser** and confirm **Save and sync**. Opening a page, upgrading Tuning or viewing a suggestion never uploads local preferences.
3. Sign in to the **same account on the same Pi server** on your other devices. They follow your profile automatically; no second import is needed. Look for **Synced with your Pi account**.

Appearance, fonts, folder and space styles, conversation width, reading settings, highlights, sidebar layout, favorites, bookmark references, reading positions, shortcuts and the command menu sync in both directions. The layout still depends on screen size and access. Assistant permissions stay in each browser; previews, selections and decisions stay on the page.

Wait for a save to finish before editing on another device. Pi saves the whole profile; simultaneous writes from two devices can overwrite one another. If a save isn’t confirmed, check your settings after reconnecting and retry.

**Stop sync everywhere** requires confirmation. It clears the server profile and returns each browser to its own earlier settings, if still available. It does **not** copy changes made during sync back to browser storage. Sync is not a versioned backup.

## Reset and upgrade

In Appearance or Typography, **Restore appearance defaults** resets themes, typography, corners, motion and both highlights only. **Reset all Tuning settings** also resets your folder and space styles, shortcuts, command menu, conversation width, reading settings, bookmarks, reading positions, sidebar preferences, terminal and link tweaks and local Assistant permissions. Both require confirmation. With sync on, resets affect the whole profile without turning sync off. Terminal and link tweaks and Assistant permissions are reset only in this browser. Upgrading from 0.5.0, 0.6.0, 0.7.0, 0.8.0, 0.9.0, 0.10.0, 0.11.0 or 0.12.0 keeps your previous browser settings.

**Upgrading from 0.4.0:** to avoid an error when the old version shuts down, close Pi Roam pages before applying, then reopen them. If a page was open, refresh it after the update. Version 0.5.0 fixes this for future hot reloads.

## Compatibility and privacy

Tested with Pi Roam 1.12.0. Requires `pi.chrome`, `pi.harness`, `pi.preferences` and `pi.transcript`. Pi stores the optional profile (`edikabe.tuning.profile`, schema v1) per signed-in person, not per workspace. The worker serves the catalogs and proposals, not the profile. The original browser preferences remain separate, including the 0.1.0 sidebar choice. Shortcuts store IDs rather than names, URLs or permissions. Pi resolves access and navigation. Disable **Tuning** in Plugins to remove all effects.

Appearance follows Pi’s design tokens and scoped page markers, without downloading fonts or changing the native theme preference. The panel, icon controls and dock use Pi’s preferences and Coding rail extension points. For title alignment Tuning watches only the rail tree, distinguishing visible conversations with and without a leading emoji. It never rewrites or stores the titles. Existing v1 profiles load without either optional switch and aren’t rewritten on load. The width setting targets Coding’s transcript and start layout. Pi doesn’t expose a self-contained sidebar: a page hold renders the rail next to the original main area via a React portal. Coding keeps its own sidebar, and apps that control their own chrome (such as the guided tour) stay untouched. A local, sessionless message route avoids mounting a second composer and never enters the address bar. No core edits or click interception. If Coding is off or expected layout markers are missing, the extra sidebar stays out of the way. Appearance and documentation settings do not require Coding. Retest after Pi updates.

## Local development

Run `npm ci --ignore-scripts`, `npm run check`, `npm test` and `npm run test:page` in this folder. The browser suite uses a temporary Pi and Chrome/Chromium (`CHROMIUM_BIN` if needed). Optionally set `TUNING_COMPANIONS` to a directory containing trusted `tasks/` and `agents-activity/` source snapshots without development dependencies to test the two side panes. Set `TUNING_SPACES` to a trusted Spaces source snapshot to run the space tests against the actual plugin instead of the bundled test fixture. Set `TUNING_PULSE` to a trusted Pulse source snapshot to test activity rows alongside the grouped sidebar. Set `TUNING_PREVIOUS` to a trusted earlier version to test an upgrade and opt-in sync with existing preferences. Test snapshots omit the development npm files. In the actual checkout, run `npm install --ignore-scripts` and use **Apply** after a `package.json` change; first check the list of pending plugins. To install the local folder, use **Plugins → Add plugin**.

To refresh the illustrated walkthrough, run `PI_ROAM_BROWSER_TESTS=1 node --import @earendil-works/pi-roam/v1/testing/register --test scripts/screenshots.ts`. The script uses a temporary Pi and fictional English and French examples. Set `TUNING_GUIDE` to a staging directory to review the images before replacing those in `docs/screenshots/`. The appearance panel and Assistant card screenshots are separate.

Edikabe · MIT
