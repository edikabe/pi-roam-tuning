# Tuning

## [0.21.0]

- **Sidebar**: **Pin sidebar actions** and **Pin the shortcut dock** are on by default in this browser. Turn either off to let that row scroll with the list. On desktop, the dock includes its settings button. Pulse scrolls with the conversations. If the window is too short, the sidebar returns to normal scrolling.
- **Barre latérale** : **Épingler les commandes** et **Épingler le dock de raccourcis** sont activés par défaut dans ce navigateur. Désactive l’une ou l’autre option pour faire défiler la rangée correspondante avec la liste. Sur ordinateur, le bouton de réglages reste avec le dock. Pulse défile avec les discussions. Si la fenêtre est trop basse, le défilement normal reprend.
- **Desktop**: dock apps also appear in the title bar by default. The command menu stays vertically centered while filtering.
- **Links**: enable the enhanced context menu in Coding to open or copy web links and discover actions from compatible plugins. The setting is off by default and local to this browser.
- **Icons**: find 💓 in the picker or ask the Assistant for a project or space icon. Review the suggestion before applying it without renaming anything.
- **Ordinateur** : les apps du dock apparaissent aussi dans le bandeau par défaut. Le menu de commandes reste centré verticalement pendant le filtrage.
- **Liens** : active le menu contextuel enrichi dans Coding pour ouvrir ou copier des liens web et accéder aux actions des plugins compatibles. Ce réglage est désactivé par défaut et propre à ce navigateur.
- **Icônes** : retrouve 💓 dans la palette ou demande à l’Assistant de proposer une icône de projet ou d’espace. Vérifie la carte avant de l’appliquer, sans changer le nom.

## [0.20.0]

- Under **Sidebar → Unread and activity**, turn on **Project and space activity** in this browser. Each ancestor shows the native working indicator until the last accessible session stops, even when collapsed. The indicator aligns with session marks on the right. When Tempo is enabled, it automatically follows Tempo’s sidebar animation. Pulse is optional; unread counts stay separate.
- **Hide locks on conversations, projects and spaces** is off by default. Turn it on to hide these icons in this browser only. Sharing and permissions stay the same.
- Dans **Barre latérale → Non-lus et activité**, active **Activité des projets et espaces** dans ce navigateur. Chaque parent affiche l’indicateur natif jusqu’à la fin de la dernière discussion active accessible, même si la branche est repliée. L’indicateur s’aligne à droite avec celui des discussions. Si Tempo est actif, il reprend automatiquement son animation de barre latérale. Pulse est facultatif et les compteurs de non-lus restent indépendants.
- **Masquer les cadenas des discussions, projets et espaces** est désactivé par défaut. Active cette option pour masquer ces icônes uniquement dans ce navigateur. Le partage et les autorisations restent inchangés.

## [0.19.0]

- **Conversations → Keep reading position**: reduce jumps when older messages load, their height changes shortly afterwards, or a draft grows onto more lines. Use the down arrow to follow the latest messages again. Off by default and local to this device, independent of **Remember reading position**.
- **Conversations → Stabiliser la lecture** : limite les sauts quand les anciens messages se chargent, changent de hauteur juste après leur affichage ou que la saisie passe sur plusieurs lignes. La flèche vers le bas permet de suivre à nouveau les derniers messages. Ce réglage local à l’appareil est désactivé par défaut et indépendant de **Mémoriser la position de lecture**.

## [0.17.0]

- **Find settings** by section or goal. Search from the home screen or any section, use ↑/↓ and Enter to jump to a setting without changing it, or Escape to clear the search. Return to results with your query intact.
- **Browse compact sections** with collapsible groups and direct access to standalone switches. The last section and open groups stay in this browser, outside the sync profile.
- **Retrouve les réglages** par rubrique ou par besoin. Depuis l’accueil ou une rubrique, utilise ↑/↓ et Entrée pour atteindre un réglage sans le modifier, ou Échap pour effacer la recherche. Le retour aux résultats conserve ta saisie.
- **Parcours des rubriques plus compactes** avec des groupes repliables et des interrupteurs isolés directement accessibles. La dernière rubrique et les groupes ouverts restent dans ce navigateur, hors du profil synchronisé.

- **Sidebar → Unread and activity → Pulse unread badges**: choose a count or dot, its color and placement on projects and spaces. Optional and local to this browser. Pulse keeps handling unread state.
- **Barre latérale → Non-lus et activité → Non-lus de Pulse** : choisis un compteur ou une pastille, sa couleur et sa position sur les projets et espaces. Option locale au navigateur, désactivée par défaut. Pulse conserve la gestion des non-lus.

## [0.14.0]

- **Sidebar → Manual unread markers**: use a conversation’s ⋯ menu to mark it as unread. A dot and bold title stay visible until you reopen the conversation or remove the marker. Off by default. Up to 500 markers stay in this browser without changing Pi notifications, reading positions or existing sync profiles.
- **Barre latérale → Marquage manuel des discussions non lues** : marque une discussion comme non lue depuis son menu ⋯. Un point et un titre en gras la signalent jusqu’à sa prochaine ouverture ou au retrait du repère. Désactivée par défaut, cette option conserve jusqu’à 500 repères dans ce navigateur sans modifier les notifications de Pi, les positions de lecture ni les profils synchronisés.

## [0.13.0]

- **Conversations → Remember reading position**: return to the last passage you read, locally or across devices with private sync. Off by default. Direct links, bookmarks and Back take priority. Existing v1 profiles remain compatible. Tuning stores up to 100 positions without message text.
- [Illustrated user guide](docs/user-guide.md): all eight settings sections, desktop and phone examples, and links to companion plugins.
- **Discussions → Mémoriser la position de lecture** : retrouve le dernier passage lu dans ce navigateur ou sur tes autres appareils avec la synchronisation privée. L’option est désactivée par défaut. Les liens directs, les marque-pages et le retour arrière restent prioritaires. Les profils v1 restent compatibles. Tuning conserve jusqu’à 100 positions sans le texte des messages.
- [Guide utilisateur illustré](docs/guide-utilisateur.md) : les huit rubriques, des exemples sur ordinateur et téléphone et des liens vers les plugins complémentaires.

## [0.12.0]

- **Conversations → Message bookmarks**: optionally mark questions and finished answers, search their labeled excerpts at the top of the title index and jump directly to the saved message. Only references are stored, including with optional private sync.
- **Discussions → Marque-pages** : marque des questions et des réponses terminées, recherche leurs extraits identifiés en tête du sommaire et rejoins directement le message enregistré. Seules les références sont conservées, y compris avec la synchronisation privée facultative.

## [0.11.0]

- **Tweaks → Terminal**: optionally start a terminal when the pane opens empty. Closing the last terminal leaves it empty until the next opening.
- Replace the desktop side list with horizontal tabs. With one tab hidden, **+ New terminal** stays at the top left. The phone switcher is unchanged. These preferences stay in this browser; the v1 sync profile is unchanged.
- **Tweaks → Terminal** : crée automatiquement un terminal à l’ouverture du panneau vide si tu actives cette option. Fermer le dernier terminal laisse le panneau vide jusqu’à sa prochaine ouverture.
- Remplace la liste latérale par des onglets horizontaux sur ordinateur. Quand l’onglet unique est masqué, **+ Nouveau terminal** reste en haut à gauche. Le sélecteur mobile reste inchangé. Ces réglages restent dans ce navigateur, sans modification du profil synchronisé v1.

## [0.10.0]

- **Conversations → Reading and navigation**: preview and enable a searchable **Question index** on the conversation title. Select a question to jump to it in Pi’s full thread without losing the draft. Load earlier questions on demand. Highlighted messages show a single destination ring.
- Optional clickable breadcrumbs, on-demand or always-visible message times and Zen mode with individually expandable technical details. The optional v1 profile syncs applied settings only, never question titles or reading position.
- **Discussions → Lecture et navigation** : essaie et active le **Sommaire des questions**, puis ouvre-le en cliquant sur le titre de la discussion. Recherche une question et rejoins-la dans le fil complet sans perdre ton brouillon. Charge les questions précédentes à la demande. Un seul contour identifie la bulle mise en évidence.
- Fil d’Ariane cliquable, heures à la demande ou permanentes et mode Zen avec détails techniques dépliables individuellement. Le profil v1 facultatif synchronise les réglages appliqués, jamais les titres des questions ni la position de lecture.

## [0.9.0]

- Right-click an expandable row or section heading to **Collapse all** or **Expand all** in just that branch, in either layout. Row actions are also available from **⋯**.
- In grouped mode, Resources and Inherited start collapsed inside projects and spaces. Change the default in Sidebar. Manual choices take priority for each section in each folder, without changing root resources.
- **Collapse all in the sidebar**: fold open sections and nested folders in either layout from the command menu, without leaving the conversation. Assign a shortcut in Pi’s Keyboard shortcuts; none is set by default.
- **Sidebar → Group by type**: preview and reorder sections before applying. Keep conversations separate from each folder’s collapsible Resources group. Archive and optional Pulse sections share the same bold headings, chevrons and row alignment. Optional counts, empty-section filtering, remembered folds and compact spacing. Native remains the default.
- Align access marks across folders and conversations, inset chevrons, center counts and separate clipped titles from menus. With aligned titles, preview optional speech bubbles for conversations without a leading emoji.
- Match Archive spacing and show its count even when collapsed (`+` for a partial count). Align project and space chevrons with conversation icons or keep names aligned. Preview and sync the indent per level (8–32 px, default 16 px).
- Add personal favorites from row menus and optionally show the last five conversations viewed in this browser. The optional v1 profile syncs layout and favorite IDs, not history or folds.
- Dans les deux dispositions, un clic droit sur une ligne ou une section repliable propose **Réduire tout** et **Développer tout** pour cette seule branche. Les lignes proposent aussi ces actions dans **⋯**.
- En mode regroupé, Ressources et Héritées sont repliées par défaut dans les projets et espaces. Ce réglage se modifie dans Barre latérale. Tes choix manuels priment pour chaque section de chaque dossier, sans modifier les ressources de la racine.
- **Tout replier dans la barre latérale** : replie les sections et dossiers ouverts dans les deux dispositions depuis la palette de commandes, sans quitter la discussion. Choisis ton raccourci dans les réglages clavier de Pi ; aucune touche n’est attribuée par défaut.
- **Barre latérale → Regrouper par type** : prévisualise et réordonne les sections avant d’appliquer. Chaque dossier sépare ses discussions de son groupe Ressources repliable. Les archives et les sections facultatives de Pulse reprennent les mêmes titres en gras, chevrons et alignements. Compteurs, masquage des sections vides, mémorisation et mode compact en option. La disposition native reste celle par défaut.
- Aligne les indicateurs d’accès des dossiers et discussions, dégage les chevrons du bord, centre les compteurs et espace les titres tronqués et les menus. Avec les titres alignés, prévisualise les bulles facultatives des discussions sans emoji initial.
- Harmonise les marges des archives et affiche leur compteur même une fois repliées (`+` si le nombre est partiel). Aligne les chevrons des projets et espaces sur les icônes des discussions ou garde les noms alignés. Prévisualise et synchronise le retrait par niveau (8 à 32 px, 16 px par défaut).
- Ajoute des favoris personnels depuis le menu des lignes et affiche, si tu le souhaites, les cinq dernières discussions consultées dans ce navigateur. Le profil v1 facultatif synchronise la disposition et les identifiants des favoris, pas l’historique ni l’état des sections repliées.

## [0.8.0]

- **Tuning → Sync**: start on the browser you customized. Once confirmed, an optional personal profile follows your account across devices via `pi.preferences`. Existing browser settings stay separate. Opening another browser never seeds a profile.
- Preview stays on the page. Approved changes, undo and resets follow your profile. Assistant permissions remain browser-specific. Added save status and confirmation before stopping sync everywhere.
- Keep emoji, icons and folder colors visible on tablets and phones without hover. Align project labels with other rows by moving the expand arrows into the margin. No need to sync again.
- **Customize space…**: style spaces and subspaces from the optional `edikabe.spaces` plugin with the same palette and Assistant previews as folders. The original icon stays visible on touchscreens. Only your account sees your changes.
- Keep chevrons beside project and space icons on desktop. Align pinned and regular conversation titles on desktop, tablet and phone, even without emoji. Two independent personal switches, also available in Assistant previews. Existing v1 profiles need no new sync. A row’s context menu opens its palette first.
- **Tuning → Synchro** : commence depuis le navigateur que tu as personnalisé. Après confirmation, un profil personnel facultatif suit ton compte sur tous tes appareils via `pi.preferences`. Les anciens réglages du navigateur restent séparés. Ouvrir un autre navigateur ne crée jamais de profil.
- L’aperçu reste sur la page. Les changements approuvés, les annulations et les réinitialisations suivent ton profil. Les autorisations de l’Assistant restent propres au navigateur. Ajout de l’état de l’enregistrement et d’une confirmation avant l’arrêt de la synchronisation partout.
- Sur tablette et téléphone sans survol, les emoji, icônes et couleurs des dossiers restent visibles. Les chevrons passent dans la marge pour aligner les noms des projets avec les autres lignes. Inutile de relancer la synchronisation.
- **Personnaliser l’espace…** : les espaces et sous-espaces du plugin facultatif `edikabe.spaces` bénéficient de la même palette et des mêmes aperçus de l’Assistant que les dossiers. L’icône d’origine reste visible sur écran tactile. Seul ton compte voit tes changements.
- Sur ordinateur, les chevrons restent à côté des icônes des projets et des espaces. Les titres des discussions, épinglées ou non, s’alignent sur ordinateur, tablette et téléphone, même sans emoji. Deux options personnelles indépendantes, également disponibles dans les aperçus de l’Assistant. Les profils v1 restent compatibles. Le menu d’une ligne ouvre sa palette en premier.

## [0.7.0]

- Tuning Assistant: ask for a suggestion in chat, compare changes, try a selection without saving, then apply, dismiss or undo locally. Only the proposal is shared.
- Choose allowed categories in **Tuning → Assistant**. Shortcuts, command menu and resets are off by default. Existing preferences are preserved.
- Four tools for themes, colors, icons and proposals, with Pi’s own switches. Requires `pi.harness` and `pi.transcript` in addition to `pi.chrome`. No server-side preference profile.
- Tuning Assistant : demande une proposition dans une discussion, compare les changements et essaie ta sélection sans l’enregistrer. Applique, refuse ou annule localement. Seule la proposition est partagée.
- Choisis les catégories autorisées dans **Tuning → Assistant**. Les raccourcis, le menu de commandes et les réinitialisations sont désactivés par défaut pour les propositions. Tes préférences existantes sont conservées.
- Quatre outils pour les thèmes, les couleurs, les icônes et les propositions, avec les interrupteurs natifs de Pi. Nécessite `pi.harness` et `pi.transcript` en plus de `pi.chrome`. Aucun profil de préférences côté serveur.

## [0.6.0]

- Five settings sections with a compact navigation menu on small screens. Existing project and dock links still open their editors.
- Compare 20 themes across four collections in light and dark mode. Follow the theme’s accent or keep a custom color. See the Appearance panel in both READMEs.
- Preview four corner styles, reduce motion, highlight the current session and tint your own messages.
- Set independent fonts and sizes for conversation text and sidebar labels. Plugin documentation now uses the interface font by default; choose Pi Roam to restore native typography. Code keeps its own font.
- Reset appearance separately. Existing folder, shortcut, width and sidebar settings are preserved.
- Cinq rubriques de réglages et un menu compact sur petit écran. Les liens des dossiers et du dock ouvrent toujours leurs éditeurs.
- Compare 20 thèmes répartis en quatre collections en mode clair ou sombre. Suis la couleur d’accent du thème ou garde la tienne. Les deux README présentent une capture du panneau Apparence.
- Compare les quatre arrondis des coins, réduis les animations, souligne la discussion active et colore tes messages.
- Règle séparément la police et la taille des discussions et des libellés de la barre latérale. La documentation des plugins reprend par défaut la police de l’interface ; choisis Pi Roam pour retrouver la typographie native. Le code garde sa police.
- Réinitialisation indépendante de l’apparence. Les réglages existants des dossiers, des raccourcis, de la largeur et de la barre latérale sont conservés.

## [0.5.0]

- Project folders: 31 colors, 32 tintable icons and 240 emoji. Browse 11 categories or search in English and French. Existing choices are preserved.
- Avoid writing to a retired command menu during subsequent hot reloads.
- Dossiers de projets : 31 couleurs, 32 icônes teintées et 240 emoji. Parcours 11 catégories ou cherche en français et en anglais. Tes choix actuels sont conservés.
- Évite les écritures dans l’ancien menu de commandes lors des prochains rechargements à chaud.

## [0.4.0]

- Owners can launch active personal plugins by name or ID in the native command menu, or browse **My plugins**. A separate per-device switch controls this feature.
- Les propriétaires peuvent ouvrir leurs plugins personnels actifs par nom ou identifiant dans le menu de commandes natif, ou parcourir **Mes plugins**. Un réglage indépendant par appareil contrôle cette option.

## [0.3.0]

- Desktop: keep the sidebar across apps and standalone views, not just Plugins. The existing switch, width and manual collapse choice are preserved.
- Ordinateur : garde la barre latérale dans les applications et les vues autonomes, plus seulement dans Plugins. L’interrupteur existant, la largeur et la réduction manuelle sont conservés.

## [0.2.0]

- Personal Tuning preferences with a confirmed reset. The original sidebar switch and existing choices are preserved.
- Project colors and icons, four conversation widths and a reorderable dock of up to eight apps or resources.
- Préférences personnelles Tuning avec réinitialisation confirmée. L’interrupteur de la barre latérale et les choix existants sont conservés.
- Couleurs et icônes de projets, quatre largeurs de conversation et dock réorganisable de huit applications ou ressources maximum.

## [0.1.0]

- Desktop: show the Coding sidebar next to Plugins, with a per-device switch in Global settings.
- Ordinateur : affiche la barre latérale de Coding à côté de Plugins, avec un interrupteur par appareil dans les réglages de Global.
