# Tuning roadmap

[Latest release on GitHub](https://github.com/edikabe/pi-roam-tuning/releases/latest) · [Changelog](CHANGELOG.md)

**Next priority:** Prepare the v0.21.0 release. Future versions are targets, not commitments.

Each customization should have its own switch and respect Pi Roam permissions. If an extension point is unavailable, Tuning should keep the native interface rather than modify Pi Roam’s core. Agents can suggest changes, but only the person reviewing them can apply them.

## v0.21.0 — Sidebar, commands and links (validated locally)

- [x] Pin actions and the desktop shortcut dock independently by default, keeping Pulse in the scrolling list.
- [x] Validate the transparent header and subtle scroll shadow with Julien.
- [x] Mirror desktop dock apps in the title bar and keep the command menu vertically centered.
- [x] Add an optional Coding link menu with browser, copy and compatible plugin actions.
- [x] Add 💓 and guide project and space icon requests to a review card.
- [x] Validate the combined changes with Julien on the integration branch.

## v0.20.0 — Sidebar activity and locks (released)

- [x] Show activity on ancestor projects and spaces, aligned with session marks and styled by Tempo when available.
- [x] Optionally hide lock icons on private conversations, projects and spaces without changing permissions.
- [x] Verify both browser-local switches with Julien.

## v0.19.0 — Stable reading (released)

- [x] Keep the visible passage in place during history paging and multiline editing (earendil-works/pi#13531, earendil-works/pi#13600).
- [x] Compensate delayed row resizing while preserving upward wheel gestures in the regression test.
- [x] Verify upward scrolling on macOS with Julien and cover return to the newest message in browser tests.

## v0.16.0 — Optional Pulse appearance (validated locally, included in v0.17.0)

- [x] Customize the shape, colour and placement of Pulse project and space badges without owning counts or changing read state.
- [x] Verify native and grouped trees, languages, device-local reset and rollback before manual testing.
- [x] Align manual unread dots with project and space counts throughout the tree.
- [x] Center group, archive and Pulse totals on the same axis as session status marks.
- [x] Confirm the appearance and immediate return to native Pulse counts with Julien.

## v0.17.0 — Settings discovery (released)

- [x] Browse by section or goal and search across accessible settings in both languages.
- [x] Separate the category home from the selected editor, remember the last section locally and make the way back prominent.
- [x] Group dense settings into independent collapsible blocks with local memory, bulk expansion and search reveal.
- [x] Keep the section title prominent with compact, neutral return controls at both ends.
- [x] Add compact cross-section search beside the current section title.
- [x] Navigate global and compact search results with the keyboard while keeping focus in the field.
- [x] Show isolated switches directly, without a redundant heading and disclosure.
- [x] Validate the settings layout and navigation with Julien.

## v0.8.0 — Private settings sync

Validated on Mac and iPad. The settings profile is optional; upgrading does not start sync.

- [x] Start sync explicitly from the browser that has the settings to keep. Never upload defaults when opening another device.
- [x] Keep appearance, typography, folder and space styles, conversations, sidebar and shortcuts in sync across browsers signed in to the same Pi account.
- [x] Preserve the previous local settings and keep Assistant permissions, previews and decisions on each device.
- [x] Keep icons and chevrons visible together on touchscreens. Align projects and spaces in portrait and landscape.
- [x] Support optional `edikabe.spaces` spaces and subspaces in the palette, row menu and Assistant. Preserve native icons on reset and keep choices private.
- [x] Keep project and space chevrons visible with a pointer. Sync the chevron and title settings independently without rewriting existing v1 profiles.
- [x] Align pinned and regular session titles with or without emoji on desktop, tablet and phone. Preserve nesting and touch controls in all three resource display modes.
- [x] Test upgrades, two browsers, account isolation, resets, undo and save failures.

## v0.9.0 — Sidebar

The grouped layout is optional. Upgrading keeps the native tree and does not change an existing v1 sync profile.

- [x] Preview an opt-in grouped layout: standalone conversations, projects, spaces and root resources. Keep Pi’s native tree by default.
- [x] Keep each folder’s resources under a separate collapsible group after conversations and subfolders (option B).
- [x] Reorder and hide sections, show section counts, hide empty groups and remember folds on the device.
- [x] Align bold section headings with the icon column at each depth, keeping chevrons in the margin.
- [x] Use the same grid in Archive and optional Pulse sections, including conversation shortcuts and touch controls.
- [x] Align access marks independently of localized times, inset chevrons and center counts. Preview optional speech bubbles for aligned titles without a leading emoji.
- [x] Match Archive’s spacing to the other sections and count accessible archived items even when folded. Mark partial counts with `+`.
- [x] Preview and sync the per-level indent (8–32 px, default 16 px) independently of the project and space chevron alignment.
- [x] Pin favorite conversations, folders and resources alongside Pi Roam’s pinned conversations.
- [x] Optionally show the five most recently viewed conversations across folders, with device-only history.
- [x] Offer a compact layout with less space between rows while preserving touch targets.
- [x] Collapse all open sidebar folders and sections in either layout from the command menu or a personal keyboard shortcut. Preserve the active conversation and draft.
- [x] Start Resources and Inherited collapsed inside projects and spaces by default. Sync the opt-out, not the per-folder choices. Restore manual openings and closures independently.
- [x] Collapse or expand a single branch from the context menu of each foldable row and heading. Keep Pi’s row actions and touch menu in both layouts.

### Manual follow-up

- [ ] Check the grouped layout, branch menus, remembered resource sections and collapse command on a physical Mac and iPad.

### Suggested sidebar follow-ups after v0.9.0 (unscheduled)

- [ ] Show the number of conversations in each folder.
- [ ] Restore the sidebar scroll position when switching apps.
- [ ] Show quick actions on hover or keyboard focus to rename, move, pin or archive a conversation.

## v0.10.0 — Conversation navigation

- [x] Open a searchable question index from the conversation title. Keep the native thread and draft, no toolbar or persistent panel. Leave it off by default.
- [x] Preview the same title menu in settings. Read all earlier development choices without rewriting local or synced profiles.
- [x] Keep the title usable with or without clickable breadcrumbs. Respect ancestor access.
- [x] Jump to a question by click, touch or Enter. Dismiss with Escape or outside press. Keep native deep links and a single destination ring on highlighted messages.
- [x] Index committed human prompts. Load older pages on demand; keep titles and searches out of the profile.
- [x] Provide independent timestamps and Zen mode with reversible technical disclosures. Preserve pending actions and the native steps view.
- [x] Test both languages, narrow panes, long discussions, touch, existing v1 profiles and optional sync.
- [x] Validate the title menu manually on iPhone, Mac and iPad.

## v0.11.0 — Terminal tweaks

- [x] Add a separate Tweaks section with per-browser options and native defaults.
- [x] Start a terminal when an empty pane opens, not when the last terminal closes.
- [x] Offer horizontal desktop tabs with controls at the top left and preserve the mobile switcher.

## v0.12.0 — Message bookmarks

- [x] Choose the collapsible section above the question index, with explicit Question and Answer labels and no new toolbar.
- [x] Bookmark individual messages, search their excerpts and jump to the exact entry. Store references only, with optional private sync.
- [x] Validate the bookmark workflow manually.

## v0.13.0 — Resume reading

- [x] Add an independent opt-in, off by default. Keep the native transcript, title and composer.
- [x] Remember a committed entry and relative progress locally or in the existing private sync profile. Follow new messages again at the end.
- [x] Give explicit message links, index jumps, bookmarks and native history priority. Do not move an already open conversation on a remote update.
- [x] Exercise long threads, two screen widths and older v1 profiles. Store no message text.
- [x] Validate the reading workflow manually.

### Illustrated user guides

- [x] Cover all eight sections in [English](docs/user-guide.md) and [French](docs/guide-utilisateur.md), from first use through permissions, device differences, sync and recovery.
- [x] Show real desktop and phone layouts with fictional data, including the same conversation before and after customization.
- [x] Verify both languages, the table of contents and companion plugin links. Complete manual review on iPad.

## Conversation reading — Next steps (version to be decided)

- [ ] Collapse and reopen a question and its replies without hiding pending requests or errors.

## v1.0.0 — Stability and portability

- [ ] Check compatibility across supported Pi Roam versions and verify native fallbacks.
- [ ] Measure and improve performance in large workspaces and long conversations.
- [ ] Audit keyboard navigation, screen reader labels and contrast on desktop and mobile.
- [ ] Explore importing and exporting personal preferences.
- [ ] Explore named profiles for switching between sets of preferences.

## Backlog — Unscheduled

- [ ] Suggested plugin manager improvements: search, filters, favorites and grouping by author.
- [ ] Explore optional dotfiles for versioned defaults. Define how local overrides take precedence and which settings must stay private before choosing a storage format.

## Completed milestones

See [GitHub Releases](https://github.com/edikabe/pi-roam-tuning/releases) for publication status and the [README](README.md) for current settings.

| Version | Highlights |
| --- | --- |
| v0.14.0 | Mark conversations as unread in the sidebar and clear local markers manually or by reopening the conversation. |
| v0.13.0 | Resume reading locally or with private sync. Explore the illustrated English and French guides. |
| v0.12.0 | Bookmark a question or answer, search saved excerpts in the title index and jump back to the exact message. |
| v0.11.0 | Automatically open a terminal in an empty pane and arrange terminal tabs horizontally on desktop. |
| v0.10.0 | Jump to questions from the conversation title, follow breadcrumbs, show timestamps and fold technical details. |
| v0.9.0 | Group the sidebar, reorder sections, keep favorites and recent conversations, and expand or collapse a branch. |
| v0.8.0 | Opt in to private settings sync, customize spaces and align sidebar titles across desktop and touchscreens. |
| v0.7.0 | Tuning Assistant: review suggestions in chat, preview selected changes and apply or undo them locally. |
| v0.6.0 | Compare 20 themes, customize typography and corners, and highlight conversations and messages. |
| v0.5.0 | Choose from 31 folder colors and search 32 tintable icons and 240 emoji in English or French. |
| v0.4.0 | Launch personal plugins from the native command menu. |
| v0.3.0 | Keep the sidebar across desktop apps while preserving its width and collapsed state. |
| v0.2.0 | Configure folder styles, conversation width and a shortcut dock in personal preferences. |
| v0.1.0 | Keep the Coding sidebar visible in Plugins on desktop. |
