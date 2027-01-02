# Tuning · User guide

Open **your name → Your preferences → Tuning**. On smaller screens, a menu replaces the tabs. Your changes don’t affect anyone else’s interface.

On first use, only categories and search appear. **By section** opens the selected settings directly. This browser remembers your last section without syncing it. Use the chevron beside the title or **Back to categories** at the bottom of the panel to switch sections or browse **By goal**. With Pulse active, try “badge” or **By goal → Spot unread items**. Select a result to highlight the control without changing it. If a setting depends on another, start with the indicated prerequisite. **Back to results** keeps your search.

In **Appearance**, **Typography**, **Conversations** and **Sidebar**, open individual groups or choose **Expand all**. **Collapse all** affects only the current section. This browser remembers open groups. The search field beside the title searches all of Tuning, showing the current section first. In either search field, ↑ and ↓ move through results without leaving the field. Enter opens the selected result (or the first by default) and Escape clears the search. Search opens the relevant group without closing others. For Pulse, go to **Sidebar → Unread and activity**.

[Français](guide-utilisateur.md) · [Settings reference](../README.md)

## Contents

1. [Appearance](#appearance)
2. [Typography](#typography)
3. [Conversations and reading](#conversations-and-reading)
4. [Sidebar](#sidebar)
5. [Folders and spaces](#folders-and-spaces)
6. [Shortcuts](#shortcuts)
7. [Terminal and links](#terminal-and-links)
8. [Assistant](#assistant)
9. [Sync](#sync)
10. [Undo changes](#undo-changes)

## Appearance

| Before · Pi Roam | After · Lavender, favorites and bookmarks |
| --- | --- |
| [![Trip to Lyon with the Pi Roam theme and native sidebar layout.](screenshots/before-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/before-en.png) | [![Lavender theme, tinted questions, breadcrumbs, bookmarks and a grouped sidebar with Roadmap in the dock.](screenshots/after-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/after-en.png) |

**All themes** shows all 20 thumbnails. Select one to apply the theme. It follows Pi’s light or dark mode.

[![All 20 themes in dark mode, from Pi Roam to Terminal, with Lavender selected.](screenshots/themes-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/themes-en.png)

- **Accent color**: pick a fixed color for links and selections or choose **Use theme color** to follow the palette.
- **Corner rounding**: **Pi Roam** preserves the original style. **Square**, **Soft** and **Rounded** affect buttons, menus and bubbles, among other controls.
- **Reduce motion** shortens transitions without hiding activity.

## Typography

Choose a font for each area: **Pi Roam** (original), **Interface**, **System**, **Serif** or **Monospace**. **Plugin documentation** defaults to **Interface**. Code keeps its own font.

With Coding, set conversation and sidebar text sizes independently: **Small**, **Default**, **Large** or **Extra large**. The composer stays unchanged.

[![The same conversation in light mode with large serif replies on a Matcha background.](screenshots/matcha-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/matcha-en.png)

## Conversations and reading

**Tint my messages** distinguishes your questions from replies. On desktop, **Conversation width** also sets the composer width: **Narrow**, **Default**, **Wide** or **Full width**.

### Question index and bookmarks

1. In **Conversations → Reading and navigation**, enable **Question index**, then **Message bookmarks**. Choose **Apply reading settings** or **Cancel** to discard the preview.
2. Tap the bookmark beside a question or below a finished reply to add or remove it.
3. Open the conversation title. Select an excerpt to jump to the message without losing your draft.

[![Phone index before searching: the bookmarked question and answer appear above all three questions.](screenshots/index-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/index-en.png)

Search covers loaded questions and bookmarked excerpts, not every reply. Choose **Load earlier questions** to search further back. **Enter** opens the first available result. **Escape** closes the menu.

Turning bookmarks off hides them without deleting them. To remove a broken reference, use the cross beside **Message unavailable**.

### Other reading settings

These work without the index. Apply your changes after editing.

- **Breadcrumbs**: open an accessible parent folder from the conversation title.
- **Message timestamps**: **Native** keeps Pi’s display, **Always** shows the time, **On demand** reveals it on hover, keyboard focus or tap.
- **Zen mode**: fold completed steps. Open **Technical details** to inspect them. Pending requests stay visible.
- **Keep reading position**: hold your place as older messages load or the message box grows. Enable this on each affected device. Use the down arrow to return to the newest message.
- **Remember reading position**: return to the last passage you read. Scroll to the bottom to follow new messages. Direct links and bookmarks take priority.

## Sidebar

**Pin sidebar actions** and **Pin the shortcut dock** are on by default in this browser. Turn either off to let that row scroll with the list. On desktop, the dock includes its settings button. Pulse scrolls with the conversations. If the window is too short, the sidebar returns to normal scrolling.

Under **Sidebar → Unread and activity**, turn on **Project and space activity** in this browser. Each ancestor shows the native working indicator until the last accessible session stops, even when collapsed. The indicator aligns with session marks on the right. When Tempo is enabled, it automatically follows Tempo’s sidebar animation. Pulse is optional; unread counts stay separate.

**Hide locks on conversations, projects and spaces** is off by default. Turn it on to hide these icons in this browser only. Sharing and permissions stay the same.

**Current conversation** tints the selected row. **Keep the sidebar in all apps** keeps Coding’s sidebar visible for owners on desktop.

### Mark a conversation as unread

Turn on **Manual unread markers** (off by default). In the sidebar, choose **⋯ → Mark as unread** on a conversation. A dot and bold title identify it even if you are still reading it. Switch to another conversation and return to clear the marker, or choose **⋯ → Remove unread marker** without opening it.

The last 500 markers stay in this browser, even with private sync enabled. Markers do not change Pi notifications or your reading position.

### Pulse unread indicators

With project counts available in Pulse, turn on **Pulse unread badges**. Choose **Count** or **Dot**, the theme color or one of 31 colors, and **Before the name**, **After the name** or **End of row**. The preview uses an example. Projects and spaces update immediately. Turn the switch off to restore Pulse’s own display. Choices stay in this browser even with sync on. Pulse still handles counting, read marks and the reading delay.

### Groups and favorites

In **Sidebar organization**, choose **Group by type**. Check the sections to display, reorder them by dragging or using the arrows, then select **Apply layout**. Apply **Native** to restore Pi’s tree.

- **Favorites**: choose **⋯ → Add to favorites** on a conversation, folder or local resource. **Remove from favorites** removes only the shortcut.
- **Recent**: the last five conversations in this browser. Turning the section off clears the list.
- **Conversations** and **Resources** show root items. **Projects** and **Spaces** keep their own conversations, subfolders and resources. Nothing moves.

With [Pulse](https://github.com/edikabe/pi-roam-pulse), the sidebar also shows active conversations and replies waiting for you to read.

### Layout and folding

- **Compact layout** reduces spacing. **Hide empty sections** removes unused headings. Enable **Show counts** to see how many items each section contains, excluding descendants.
- **Indent per level**: 8–32 px. **Reset indentation** restores 16 px.
- **Keep folder and space chevrons visible** shows arrows without hovering. Uncheck **Align project and space chevrons with conversation icons** to align names instead.
- **Align conversation titles** reserves a column for emoji. In grouped mode, **Show a speech bubble for titles without a leading emoji** fills the empty slots.
- **Start with Resources and Inherited collapsed in projects and spaces** sets their initial state. **Remember expanded and collapsed sections on this device** saves subsequent choices per folder.

For one branch, right-click or use **⋯ → Collapse all / Expand all**. For the entire sidebar, press **⌘K** or **Ctrl+K**, then choose **Collapse all in the sidebar**. [Assign a shortcut](../README.md#collapse-all-in-the-sidebar).

## Folders and spaces

In **Sidebar → Folder colors and icons** or **⋯ → Customize folder…**, choose from 31 colors, 32 tintable icons and 241 emoji. Search in English or French, with or without accents.

Search for “heart” to find 💓. You can also ask the Assistant for an icon. Review the card before applying it. The name stays unchanged.

[![Studio palette with Violet and the rocket selected, plus the search field and category picker.](screenshots/folder-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/folder-en.png)

With the optional [Spaces](../README.md#spaces) plugin installed, look for **Folder and space colors and icons**. Use **Customize space…** on a space or subspace.

Switch styling off to hide your choices without losing them. **Reset this folder** and **Reset this space’s style** clear only the selected style.

## Shortcuts

**Shortcut dock** (desktop): select Global or a project, then **Add a shortcut…**. Add up to eight apps or resources with a view. Reorder them with the arrows. Turning off the dock keeps the list.

In a conversation, [Tasks](https://github.com/edikabe/pi-roam-tasks) and [Agent activity](https://github.com/edikabe/pi-roam-agents-activity) open in a side pane when available.

[![Dock: Studio’s Roadmap document comes before Plugins. The command menu is enabled separately.](screenshots/dock-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/dock-en.png)

**Show dock apps in the title bar** (on by default in this browser): when the desktop dock is on, its apps also appear in the title bar or **⋯**. Agent activity and Routines keep their own session buttons. Resources stay in the sidebar.

On desktop, the command menu stays vertically centered as you filter results. On phones, it still opens in a drawer.

**Show my plugins in the command menu** (owners) works without the dock. Press **⌘K** or **Ctrl+K** and search for **My plugins**, a name or an ID.

## Terminal and links

### Links

In **Tweaks → Links**, turn on **Enhanced link menu** (off by default). Right-click an external HTTP or HTTPS link in a Coding conversation. **Open normally** activates the original link without a compatible plugin taking over. **Open in default browser** asks the host to open it externally (in a browser this can mean a new tab). **Copy link address** copies the full URL, including its query and fragment. If clipboard access fails, check your browser permissions. Downloads, editors and internal Pi links keep their own menus.

- **Show plugin actions** adds choices when supported: **Open in Vite** for an accessible local preview, or Prism placements with desktop Islands enabled. If a target disappears, reopen the menu. Older plugin versions may still intercept normal clicks or lack these actions.
- **Prefer compatible plugins** controls simple clicks independently. Turn it off to let the usual Pi or Prism behavior handle the link without routing to a plugin like Vite. Modified clicks keep their shortcuts.

These settings are local to this browser. Turn off the menu to restore the previous context menu. [Optional plugin contract](link-actions.md).

### Terminal

In **Tweaks**, these options apply only to this browser:

- **Automatically start a terminal**: start one when the pane opens empty and you have permission. Closing the last terminal won’t restart it.
- **Horizontal terminal tabs**: replace the side list on wide screens. The mobile switcher stays unchanged.
- **Hide the tab for a single terminal**: hide its name but keep the controls at the top left.

## Assistant

> Suggest the Lagoon theme, rounded corners, a wider conversation and a violet network icon for Homelab.

[![Assistant suggestion: Lagoon, Wide and the violet network icon selected, corner rounding unchecked.](screenshots/assistant-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-en.png)

Uncheck unwanted changes. **Preview** tries your selection without saving. **End preview** restores the previous look. **Dismiss** sets the suggestion aside.

Only you can select **Apply**. **Undo** remains available on the card until the affected settings change. In shared conversations, others can see the proposal but not your choices.

**Allowed by default**: Appearance and typography, Conversations and sidebar, Folder and space icons and colors. **Opt in separately**: Shortcuts and command menu, Reset suggestions. [Permissions and tools](../README.md#tuning-assistant).

## Sync

**Saved only in this browser** means sync is off.

1. In the browser you already customized, choose **Start sync from this browser → Save and sync**.
2. On your other devices, sign in to the same account on the same Pi server. Look for **Synced with your Pi account**.

[![Sync confirmation in the customized browser, before saving the profile to Pi.](screenshots/sync-en.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/sync-en.png)

Your private profile stores settings, favorites, shortcuts, bookmark references and reading positions, not message text. Recent history, folds, terminal settings and Assistant permissions stay local. Let a save finish before editing on another device.

## Undo changes

- **Restore appearance defaults**: reset only the theme, accent, corners, motion, typography and both highlights.
- **Stop sync everywhere → Remove synced profile**: restore previous local settings where available. Changes made only in the synced profile are lost.
- **Reset all Tuning settings**: restore defaults and clear favorites, bookmarks and reading positions. Synced profiles reset across devices without stopping sync. Terminal and link settings and Assistant permissions reset only in this browser.

[Back to contents](#contents) · [Compatibility and privacy](../README.md#compatibility-and-privacy) · [More Pi Roam plugins](https://edikabe.github.io/pi-roam-plugins/)
