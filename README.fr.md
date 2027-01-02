# Tuning

[English](README.md) · [Autres plugins Pi Roam](https://edikabe.github.io/pi-roam-plugins/) · [Feuille de route (en anglais)](https://github.com/edikabe/pi-roam-tuning/blob/main/ROADMAP.md)

Tuning personnalise l’apparence de Pi Roam, la lecture des discussions, la barre latérale et les raccourcis. Les réglages sont personnels.

[Guide utilisateur illustré](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/guide-utilisateur.md) · Aussi disponible en bas de la fiche du plugin, sous **Guide utilisateur**.

Ouvre **ton nom → Vos préférences → Tuning**. Utilise les onglets ou le menu des rubriques sur petit écran. Tes réglages restent dans ce navigateur tant que tu n’as pas activé la synchronisation pour ton compte Pi.

À la première ouverture, seules les catégories et la recherche apparaissent. **Par rubrique** ouvre directement les réglages de la carte choisie. Le navigateur retient la dernière rubrique, sans synchroniser ce choix. Utilise le chevron à gauche du titre ou **Retour aux catégories** en bas du volet pour changer de rubrique ou explorer **Par besoin**. Avec Pulse actif, essaie « pastille » ou **Par besoin → Repérer les non-lus**. Choisis un résultat pour rejoindre le contrôle surligné sans le modifier. Si une option dépend d’une autre, commence par le réglage indiqué. **Retour aux résultats** conserve la recherche.

Dans **Apparence**, **Typographie**, **Discussions** et **Barre latérale**, ouvre les groupes utiles ou choisis **Tout déplier**. **Tout replier** agit uniquement sur la rubrique affichée. Les groupes ouverts sont mémorisés dans ce navigateur. Le champ près du titre cherche dans tout Tuning, en présentant la rubrique actuelle en premier. Dans les deux champs de recherche, ↑ et ↓ parcourent les résultats sans quitter la saisie. Entrée ouvre le résultat sélectionné (ou le premier par défaut) et Échap efface la recherche. La recherche déplie le bon groupe sans fermer les autres. Pour Pulse, ouvre **Barre latérale → Non-lus et activité**.

**Accès direct** · [Apparence](#apparence) · [Typographie](#typographie) · [Discussions](#discussions) · [Barre latérale](#barre-latérale) · [Raccourcis](#raccourcis) · [Tweaks](#tweaks) · [Assistant](#tuning-assistant) · [Synchro](#synchronisation-entre-appareils) · [Réinitialisation](#réinitialisation-et-mise-à-jour)

[![Voir le panneau de réglages de Tuning : thème Lavande, couleurs d’accent et arrondi des coins.](docs/screenshots/settings-fr.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/settings-fr.png)

## Apparence

**Thème** : parcours les quatre collections ou choisis **Tous les thèmes** pour comparer les 20 miniatures. Tu gardes ton thème tant que tu ne sélectionnes pas une miniature. Quand tu rouvres le panneau, tu retrouves la collection de ton thème actuel.

| Collection | Thèmes |
| --- | --- |
| Classiques | Pi Roam, Graphite, Midnight, Nord, OLED |
| Nature | Forêt, Matcha, Lagon, Océan, Glacier |
| Tons chauds | Café, Miel, Dune, Terracotta, Cerise |
| Créatifs | Sakura, Lavande, Synthwave, Néon, Terminal |

Tous les thèmes suivent le mode clair ou sombre de Pi. OLED utilise un fond noir en mode sombre.

- **Couleur d’accent** : choisis l’une des huit couleurs pour les liens, le focus et les contrôles sélectionnés. Ta couleur reste active quand tu changes de thème. Sélectionne **Suivre le thème** pour retrouver la couleur des miniatures. Les couleurs des dossiers et des espaces restent indépendantes.
- **Arrondi des coins** : les quatre miniatures montrent le rendu des boutons. Choisis **Pi Roam** (style d’origine), **Droits**, **Adoucis** ou **Arrondis**. Le choix s’applique aux boutons, aux champs de saisie, aux menus, aux lignes sélectionnées dans la barre latérale et aux bulles de tes messages. Les interrupteurs et les éléments qui utilisent leurs propres styles gardent leur forme.
- **Réduire les animations** raccourcit les transitions de mouvement sans masquer les indicateurs d’activité.

## Typographie

Prévisualise tes choix sur des exemples. Choisis la police des README, des notes de version et de l’aide des plugins. **Interface** est sélectionnée par défaut ; **Pi Roam** rétablit la typographie d’origine. Tu peux aussi choisir Système, Avec empattements ou Monospace. Le code garde sa police.

Lorsque Coding est activé, règle séparément la police et la taille des messages des discussions et des libellés de la barre latérale. La zone de saisie, les autres documents et la taille de texte de Pi restent inchangés.

## Discussions

- **Colorer mes messages** : distingue tes messages des réponses grâce à la couleur d’accent.
- **Largeur des conversations** (ordinateur) : choisis **Étroite**, **Par défaut**, **Large** ou **Pleine largeur**. La conversation et la zone de saisie s’adaptent à l’espace disponible dans leur panneau. **Par défaut** conserve la largeur native de Pi.

### Lecture et navigation

Dans **Tuning → Discussions → Lecture et navigation**, active **Sommaire des questions**, essaie le titre de la discussion d’exemple puis choisis **Appliquer les réglages de lecture**. Pi conserve son affichage natif par défaut.

Clique sur le titre de la discussion **⌄** pour ouvrir le sommaire. Tape quelques mots et sélectionne une question, ou appuie sur **Entrée** pour choisir le premier résultat. Le sommaire se ferme et Pi rejoint le message dans le fil complet, sans perdre ton brouillon. Appuie sur **Échap** ou clique ailleurs pour fermer le sommaire sans te déplacer. Le titre reste cliquable même si le fil d’Ariane est désactivé.

Le sommaire reprend les messages que les personnes ont adressés à l’agent, sans les échanges entre personnes, les résultats des outils ni les rapports d’agents. Choisis **Charger les questions précédentes** pour étendre la recherche. Le sommaire est supprimé si tu perds l’accès à la discussion.

Une fois le **Sommaire des questions** activé, coche **Marque-pages** et applique les réglages. Touche le signet à côté d’une question ou à côté de Copier et Citer sous une réponse terminée. Touche-le à nouveau pour le retirer. Ouvre le titre de la discussion : les **Marque-pages** précèdent les questions, avec la mention **Question** ou **Réponse** devant chaque extrait. La recherche couvre les deux listes. Choisis un extrait pour rejoindre le message exact, même sur une page plus ancienne. Tu peux replier la section, qui disparaît quand elle est vide.

Désactiver les marque-pages les masque sans les effacer. Tuning ne conserve que les identifiants de session, de conversation et de message ainsi que le type de message, dans ce navigateur ou dans ton profil privé si tu as activé la synchronisation. Les extraits sont lus à l’ouverture du sommaire, selon tes droits du moment.

**Stabiliser la lecture** limite les sauts quand les anciens messages se chargent ou que le champ de saisie grandit. Active ce réglage dans **Conversations** et applique-le. Désactivé par défaut, il reste sur cet appareil et fonctionne sans le sommaire. Utilise la flèche vers le bas pour suivre à nouveau les derniers messages.

**Mémoriser la position de lecture** fonctionne sans le sommaire et reste désactivé par défaut. Active ce réglage et applique-le. Arrête-toi au milieu d’une longue réponse, puis rouvre la discussion. Si la synchronisation est activée, essaie sur un autre appareil connecté au même compte Pi. Tuning retrouve le message et la proportion déjà parcourue. Le passage peut varier légèrement si les lignes se répartissent autrement. Une discussion déjà ouverte sur un autre écran ne bouge pas.

Redescends tout en bas pour suivre à nouveau les derniers messages. Les liens directs, les marque-pages et la navigation arrière de Pi sont prioritaires. Si le message n’est plus disponible, le fil natif reste utilisable. Tuning garde jusqu’à 100 positions dans ce navigateur ou dans ton profil privé synchronisé : uniquement les identifiants de session, de discussion et de message et la progression. Désactiver l’option suspend l’enregistrement et la reprise sans effacer les positions.

Trois autres options fonctionnent indépendamment du sommaire :

- **Fil d’Ariane** : suis le chemin de Pi depuis Global jusqu’à la discussion. Seuls les emplacements accessibles sont cliquables.
- **Horodatage des messages** : garde l’affichage de Pi, choisis **Toujours** ou sélectionne **À la demande** pour voir l’heure au survol, au clavier ou au toucher.
- **Mode Zen** : replie les étapes terminées. Ouvre les **Détails techniques** d’une ligne ou désactive Zen dans les réglages pour retrouver la vue complète. Les demandes et l’activité en cours restent accessibles.

Tuning n’enregistre ni les extraits ni les recherches. Il utilise le fil natif de Pi et n’intervient pas si un autre plugin remplace déjà cette vue.

## Barre latérale

**Épingler les commandes** et **Épingler le dock de raccourcis** sont activés par défaut dans ce navigateur. Désactive l’une ou l’autre option pour faire défiler la rangée correspondante avec la liste. Sur ordinateur, le bouton de réglages reste avec le dock. Pulse défile avec les discussions. Si la fenêtre est trop basse, le défilement normal reprend.

Dans **Barre latérale → Non-lus et activité**, active **Activité des projets et espaces** dans ce navigateur. Chaque parent affiche l’indicateur natif jusqu’à la fin de la dernière discussion active accessible, même si la branche est repliée. L’indicateur s’aligne à droite avec celui des discussions. Si Tempo est actif, il reprend automatiquement son animation de barre latérale. Pulse est facultatif et les compteurs de non-lus restent indépendants.

**Masquer les cadenas des discussions, projets et espaces** est désactivé par défaut. Active cette option pour masquer ces icônes uniquement dans ce navigateur. Le partage et les autorisations restent inchangés.

Si ta version de Pulse affiche les compteurs par projet, active **Non-lus de Pulse**. Choisis **Compteur** ou **Pastille**, la couleur du thème ou l’une des 31 couleurs, puis **Avant le nom**, **Après le nom** ou **En fin de ligne** (par défaut, dans la colonne des pastilles de non-lus). L’aperçu montre un exemple. Les projets et espaces changent immédiatement. Désactive l’option pour retrouver l’affichage de Pulse. Les choix restent dans ce navigateur même si la synchronisation est active. Pulse continue de gérer le décompte, les marques et le délai de lecture.

Active **Marquage manuel**, puis choisis **Marquer comme non lue** dans le menu ⋯ d’une discussion. Un point et un titre en gras la signalent jusqu’à sa prochaine ouverture. Tu peux aussi choisir **Retirer le repère non lu**. Ce réglage et les 500 derniers repères restent dans ce navigateur, même avec la synchronisation active. Ils ne modifient ni les notifications de Pi ni ta position de lecture.

- **Discussion active** : ajoute un trait et un fond teinté à sa ligne.
- **Garder la barre latérale dans toutes les applications** (propriétaires, ordinateur) : passe de l’accueil à [Tasks](https://github.com/edikabe/pi-roam-tasks/blob/main/README.fr.md), à [Activité des agents](https://github.com/edikabe/pi-roam-agents-activity/blob/main/README.fr.md), à Plugins, aux ressources autonomes ou aux réglages en gardant la barre de Coding à gauche. Tu peux la redimensionner, la réduire manuellement et revenir à une discussion. Coding mémorise sa largeur et son état réduit ou déployé. Désactiver l’option rétablit la disposition de chaque application sans masquer la barre native de Coding. L’ancien interrupteur de Plugins conserve ton choix et reste accessible dans **Réglages de Global → Ce Pi**.
- **Dossiers de projets** : ouvre **… → Personnaliser le dossier…** sur un projet ou sélectionne-le dans Tuning.
- **Espaces et sous-espaces** : si tu utilises le plugin facultatif [Spaces](#spaces) (`edikabe.spaces`), ouvre **… → Personnaliser l’espace…**. Dans Tuning, repère la mention **Espace ·** suivie du chemin. **Réinitialiser le style de cet espace** rétablit l’icône d’origine sans modifier les sous-espaces.

La palette est la même pour les deux : 31 couleurs, 32 icônes teintables et 241 emoji. Parcours les 11 catégories ou cherche par nom en français ou en anglais, avec ou sans accents. Les flèches permettent de parcourir la grille ; Entrée ou Espace valide le choix. Tu peux teinter l’icône d’origine ou désactiver la personnalisation sans perdre tes choix. Ni les noms ni l’affichage des autres utilisateurs ne changent.

### Spaces

Le plugin facultatif **Spaces** regroupe des discussions sans créer de dossier sur le disque. Dans Coding, choisis **Créer → ⋯ → Espace**. Pour créer un sous-espace, utilise le menu d’ajout de l’espace parent.

Spaces gère la structure ; Tuning personnalise seulement les couleurs et les icônes. Vérifie les accès et l’héritage avant de déplacer une discussion. [Personnaliser un espace](docs/guide-utilisateur.md#dossiers-et-espaces).

### Réduire ou développer une branche

Dans les deux dispositions, fais un clic droit sur un dossier, une discussion avec chevron ou un titre de section repliable. **Réduire tout** ferme ce nœud et ses sous-niveaux ouverts. **Développer tout** ouvre la branche à mesure que Pi en charge le contenu, y compris Ressources et Héritées si elles sont affichées. Les autres branches restent telles quelles. Par exemple, fais un clic droit sur **Espaces** pour développer tous les espaces, ou sur **Studio** pour développer uniquement cet espace. Sur les lignes qui ont un menu **⋯**, tu y retrouves les deux actions, y compris sur écran tactile.

### Tout replier dans la barre latérale

Dans Coding, ouvre **⌘K** (ou **Ctrl+K**) et choisis **Tout replier dans la barre latérale**. Tu peux aussi chercher « réduire tout ». Dans les deux dispositions, la commande replie les branches et sections ouvertes à l’écran, y compris les ressources imbriquées, les archives et les groupes de [Pulse](https://github.com/edikabe/pi-roam-pulse/blob/main/README.fr.md) si tu l’utilises. Ta discussion et ton brouillon restent ouverts. Répéter la commande ne déplie rien.

Pour définir un raccourci, survole la commande et choisis **⋯ → Modifier les raccourcis… → +**, ou retrouve-la dans **Vos préférences → Raccourcis clavier → Tuning**. Pi gère ce raccourci (`edikabe.tuning.collapse-all`) ; aucune touche n’est attribuée par défaut. Les sections regroupées de Tuning respectent l’option **Mémoriser les sections ouvertes et repliées sur cet appareil**. Pi et Pulse gardent leur propre gestion des replis.

### Regrouper par type

Dans **Tuning → Barre latérale → Organisation de la barre latérale**, choisis **Regrouper par type** pour essayer la disposition sur des exemples. Réordonne les sections par glisser-déposer ou avec les flèches. Choisis les sections à afficher, les compteurs, le masquage des sections vides, la mémorisation des sections repliées et le mode compact. Clique sur **Appliquer la disposition** pour enregistrer. **Annuler** abandonne l’aperçu. Pour revenir à la disposition d’origine, choisis **Native** (par défaut) et applique.

- **Discussions** liste les discussions directement à la racine. **Projets** et **Espaces** conservent leurs discussions et sous-dossiers. Dans chaque dossier, les ressources viennent en dernier, dans un groupe **Ressources** repliable. La section Ressources de premier niveau concerne celles de la racine. Le réglage de visibilité des ressources de Pi reste prioritaire. Aucun déplacement ni changement de droits.
- **Favoris** : choisis **⋯ → Ajouter aux favoris** sur une discussion, un projet, un espace ou une ressource accessible à cet emplacement. **Retirer des favoris** supprime uniquement le raccourci. Les discussions épinglées dans Pi gardent leur section d’origine.
- **Récentes** est désactivée par défaut. Elle affiche les cinq dernières discussions distinctes consultées dans Coding, tous dossiers confondus. La désactiver efface la liste. L’historique et l’état des sections repliées restent dans ce navigateur, même avec la synchronisation. Les favoris mémorisent des identifiants, pas des noms ni des droits.

Les titres en gras, les chevrons à gauche et les compteurs à droite gardent les mêmes colonnes dans toutes les sections, y compris les archives et le plugin facultatif Pulse (`edikabe.pulse`). Avec l’alignement des titres activé, le texte d’une discussion reste dans la même colonne dans Pulse, les favoris, les discussions récentes et les archives. Les chevrons restent à l’intérieur du fond de sélection.

- **Replier par défaut les sections Ressources et Héritées des projets et espaces** est cochée par défaut. Ce réglage ne s’applique qu’en l’absence de choix manuel. Si tu ouvres Ressources mais laisses Héritées repliée, tu retrouves cet état en rouvrant le projet. Les autres dossiers et les ressources de la racine restent indépendants. Décoche cette option pour que les deux sections s’ouvrent par défaut. Le réglage peut se synchroniser, mais tes choix restent dans ce navigateur. Désactive **Mémoriser les sections ouvertes et repliées sur cet appareil** pour les oublier au rechargement.
- **Aligner les chevrons des projets et espaces sur les icônes des discussions** place la première flèche sous la colonne des icônes des discussions. Décoche cette option pour aligner les noms à la place.
- **Retrait par niveau** règle le décalage entre deux niveaux de 8 à 32 px, au pixel près. Essaie 12 px pour laisser plus de place aux noms longs. **Réinitialiser le retrait** rétablit 16 px. La colonne des icônes garde sa largeur. Les deux réglages suivent ton profil si la synchronisation est activée.
- **Afficher les compteurs** réserve la place pour au moins deux chiffres. Chaque section compte ses propres éléments, sans additionner les descendants. Même repliées, les archives indiquent le nombre d’éléments que Pi te permet de restaurer. Le signe `+` indique qu’il reste des éléments à charger. Tuning ne charge pas de pages supplémentaires pour les compter et n’affiche aucun nombre si la liste est indisponible.

Les cadenas restent dans une même colonne, même sur les projets sans horodatage. Tuning mesure la largeur des indications de temps dans la langue de Pi et espace les titres tronqués, les indicateurs d’accès et les menus. Le mode compact préserve les zones tactiles. Si un autre plugin remplace déjà la barre latérale de Coding, Tuning conserve sa vue. Les anciens profils v1 s’ouvrent en mode natif sans réécriture.

### Icônes et alignement des titres

Dans **Barre latérale**, ces deux options sont activées par défaut pour les propriétaires et désactivées pour les autres utilisateurs. Elles se synchronisent indépendamment. Désactive l’une ou l’autre pour retrouver le comportement de Pi.

- **Toujours afficher les chevrons des dossiers et espaces** : à la souris ou au trackpad, la flèche reste à côté de l’icône, même sans survol. Clique sur la flèche ou l’icône pour déplier ou replier la ligne.
- **Aligner les titres des discussions** : sur ordinateur, tablette et téléphone, les titres commencent dans la même colonne, avec ou sans emoji. Un éventuel emoji occupe la colonne des icônes. Sans emoji, cet emplacement reste libre en mode natif. Dans **Regrouper par type**, l’option **Afficher une bulle pour les titres sans emoji au début** est activée par défaut. Décoche-la dans l’aperçu pour laisser l’espace libre sans décaler les titres. Les discussions épinglées suivent le même alignement que celles de Global. Les titres, les liens et l’imbrication ne changent pas.

Sur écran tactile sans survol, le mode regroupé conserve les icônes des dossiers à côté des chevrons. En mode natif, cet affichage s’active dès qu’un espace ou un dossier personnalisé est visible. Touche le chevron ou l’icône pour déplier ou replier la ligne. Quand toutes les ressources sont affichées, le chevron des discussions reste visible sur écran tactile. À la souris, il apparaît au survol, au focus clavier ou tant que la discussion est dépliée.

## Raccourcis

- **Menu de commandes** (propriétaires) : appuie sur **⌘K** ou **Ctrl+K**. Recherche un plugin par nom, titre d’origine ou identifiant (par exemple `edikabe.tasks`), ou saisis **Mes plugins** pour parcourir la liste. Le dock n’est pas nécessaire. Désactive **Afficher mes plugins dans le menu de commandes** pour retirer ces commandes. Sur ordinateur, le menu de commandes reste centré verticalement quand tu filtres les résultats. Sur téléphone, il reste dans le tiroir.
- **Afficher les apps du dock dans le bandeau** (activé par défaut dans ce navigateur) : quand le dock est actif sur ordinateur, ses applications apparaissent aussi dans le bandeau ou dans **⋯**. Agents et Routines gardent leurs propres boutons en discussion. Les ressources restent dans la barre latérale.
- **Dock de raccourcis** (ordinateur) : clique sur l’engrenage au-dessus des dossiers, sélectionne une source (Global ou un projet) et ajoute une application ou une ressource disposant d’une vue. Tu peux réordonner ou retirer jusqu’à huit raccourcis. Une ressource indisponible disparaît du dock mais reste retirable dans Tuning. Une liste vidée reste vide. Désactiver le dock conserve la liste.

Par défaut, le dock est activé uniquement pour les propriétaires, avec [Tasks](https://github.com/edikabe/pi-roam-tasks/blob/main/README.fr.md), [Activité des agents](https://github.com/edikabe/pi-roam-agents-activity/blob/main/README.fr.md) et Plugins si disponibles. Dans une discussion, Tasks et l’activité des agents s’ouvrent dans leurs panneaux latéraux s’ils sont disponibles ; ailleurs, les applications s’ouvrent en pleine page. Plugins est réservé aux propriétaires. Le dock, le réglage de largeur et la barre ajoutée sont inactifs sous 48 rem.

Le menu suit les plugins personnels actifs, y compris les plugins installés, mais pas ceux fournis avec Pi. Tuning ouvre ses préférences. Les autres entrées ouvrent une application (avec les mêmes panneaux que le dock en discussion), une ressource visible dans l’espace actuel ou héritée d’un parent, ou un espace accessible pouvant en contenir d’autres. Si plusieurs destinations existent, le menu te laisse choisir. Sans destination, la fiche du plugin s’ouvre. Aucune ressource n’est créée.

## Tweaks

- **Liens** (ce navigateur uniquement) : active **Menu contextuel enrichi** pour les liens web de Coding. Ouvre le lien normalement, utilise le navigateur par défaut ou copie son adresse. Les plugins compatibles peuvent ajouter des actions sans remplacer la disposition des panneaux.
- **Terminal** (ce navigateur uniquement) : active séparément la création automatique à l’ouverture du panneau vide et les onglets horizontaux sur grand écran. Fermer le dernier terminal laisse le panneau vide jusqu’à sa réouverture. Avec les onglets, l’onglet du terminal unique est masqué par défaut : le bouton **+ Nouveau terminal** se trouve alors en haut à gauche, au-dessus du terminal, si tu as les droits de création. Avec plusieurs terminaux, le **+** reste à gauche des onglets. Désactive **Masquer l’onglet du terminal unique** pour toujours afficher son nom.

## Tuning Assistant

Demande **« Trouve une icône pour le projet Vite. »** Tuning peut proposer une icône du catalogue pour un projet ou un espace sans modifier son nom ni le titre de la discussion. Vérifie la carte avant d’appliquer la proposition.

Essaie dans une discussion : **« Propose-moi le thème Lagon, une discussion plus large et une icône réseau violette pour mon dossier Homelab. »** L’agent peut chercher des thèmes, des couleurs et des icônes pour les dossiers et les espaces, puis afficher une proposition. Il ne peut pas l’appliquer.

[![Aperçu d’une proposition avec Lagon, une discussion plus large et une icône réseau violette. L’arrondi des coins est décoché.](docs/screenshots/assistant-fr.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-fr.png)

1. Compare tes réglages actuels avec la proposition. Décoche les changements qui ne te conviennent pas. Chaque dossier ou espace a sa ligne ; la liste des raccourcis se remplace en bloc.
2. **Prévisualiser** essaie les changements cochés sans les enregistrer. Modifie la sélection en direct, choisis **Quitter l’aperçu** ou **Refuser**. Un seul aperçu peut être actif par page. Il s’arrête quand la carte quitte la page.
3. **Appliquer** enregistre uniquement ta sélection. Si la synchronisation est active, appliquer et annuler mettent à jour tous tes appareils. **Annuler** reste disponible sur la carte jusqu’à sa fermeture ou la modification d’un des groupes de réglages concernés. Un rechargement recalcule la comparaison sans reprendre ta décision.

Dans **Tuning → Assistant**, les propositions d’apparence, de typographie, de dossiers et d’espaces, de discussions et de barre latérale sont autorisées par défaut. Les raccourcis, le menu de commandes et les réinitialisations demandent une activation préalable. Une réinitialisation proposée détaille chaque changement, respecte ces limites et ne modifie jamais les autorisations de l’Assistant. La lecture, le regroupement, les favoris, les marque-pages, les positions de lecture, le terminal et la synchronisation se règlent manuellement, sans proposition de l’Assistant. La carte ne propose que les cibles et les réglages accessibles. Les restrictions liées au propriétaire et à la taille de l’écran restent valables.

**Discussion partagée :** tous ses lecteurs peuvent voir la proposition, y compris les identifiants fournis à l’outil. Pour une proposition sensible, utilise une discussion privée. Le navigateur de chaque lecteur calcule sa propre comparaison. Tuning ne transmet ni tes préférences actuelles, ni tes cases cochées, ni tes aperçus, ni tes décisions à l’agent ou aux autres lecteurs.

Les réglages d’outils des agents de l’espace contrôlent `list_themes`, `list_colors`, `list_icons` et `propose` indépendamment de tes autorisations locales. Une proposition peut contenir jusqu’à dix dossiers et espaces au total (`folders`) ou huit raccourcis, dans la limite de 1 024 caractères JSON. Fractionne les demandes plus longues. La réponse de l’outil indique uniquement si la proposition est valide, pas ce que tu as choisi.

## Synchronisation entre appareils

1. Sur l’appareil que tu as déjà personnalisé, ouvre **Tuning → Synchro** dans **le même navigateur et le même profil**. Vérifie tes réglages avant de continuer. Si tu ne vois que les valeurs par défaut, vérifie l’adresse de Pi et le profil du navigateur. Un navigateur vierge ne peut pas lancer la synchronisation avec les valeurs par défaut.
2. Choisis **Synchroniser depuis ce navigateur** et confirme avec **Enregistrer et synchroniser**. Ouvrir une page, mettre à jour Tuning ou consulter une proposition n’envoie jamais tes réglages locaux au serveur.
3. Sur tes autres appareils, connecte-toi au **même compte sur le même serveur Pi**. Ils récupèrent automatiquement ton profil, sans deuxième import. Le panneau indique **Synchronisé avec ton compte Pi**.

L’apparence, les polices, le style des dossiers et des espaces, la largeur des discussions, les réglages de lecture, les mises en évidence, la disposition de la barre latérale, les favoris, les références des marque-pages, les positions de lecture, les raccourcis et le menu de commandes se synchronisent dans les deux sens. L’affichage dépend toujours de la taille de l’écran et de tes droits. Les autorisations de l’Assistant restent propres à chaque navigateur. Les aperçus, sélections et décisions restent sur la page.

Attends la fin d’un enregistrement avant de modifier les réglages sur un autre appareil. Pi enregistre le profil entier : deux modifications simultanées depuis des appareils différents peuvent s’écraser. Si Pi ne confirme pas l’enregistrement, vérifie tes réglages après reconnexion et réessaie.

**Arrêter la synchronisation partout** demande confirmation. Cette action efface le profil du serveur et rétablit les anciens réglages de chaque navigateur, s’ils sont encore disponibles. Les changements effectués pendant la synchronisation ne sont **pas** recopiés dans le stockage local. La synchronisation ne conserve pas d’historique.

## Réinitialisation et mise à jour

Dans Apparence ou Typographie, **Rétablir l’apparence par défaut** réinitialise uniquement le thème, l’accent, la typographie, l’arrondi des coins, les animations et les deux mises en évidence. **Réinitialiser tout Tuning** réinitialise aussi le style des dossiers et des espaces, les raccourcis, le menu de commandes, la largeur des discussions, les réglages de lecture, les marque-pages, les positions de lecture, les réglages de la barre latérale, les réglages du terminal et des liens et les autorisations locales de l’Assistant. Les deux actions demandent confirmation. Si la synchronisation est active, la réinitialisation concerne tout le profil sans désactiver la synchronisation. Les réglages du terminal et des liens et les autorisations de l’Assistant sont réinitialisés uniquement dans ce navigateur. La mise à jour depuis la 0.5.0, la 0.6.0, la 0.7.0, la 0.8.0, la 0.9.0, la 0.10.0, la 0.11.0 ou la 0.12.0 conserve les réglages du navigateur.

**Mise à jour depuis la 0.4.0 :** pour éviter une erreur de l’ancienne version à sa fermeture, ferme les pages Pi Roam avant l’application de la mise à jour, puis rouvre-les. Si la page était ouverte, recharge-la après la mise à jour. La 0.5.0 corrige ce problème pour les prochains rechargements à chaud.

## Compatibilité et confidentialité

Testé avec Pi Roam 1.12.0. Nécessite `pi.chrome`, `pi.harness`, `pi.preferences` et `pi.transcript`. Pi conserve le profil facultatif (`edikabe.tuning.profile`, schéma v1) par personne connectée, pas par espace. Le worker fournit les catalogues et les propositions, sans accès au profil. Les réglages du navigateur restent distincts, y compris le choix de la barre latérale fait en 0.1.0. Les raccourcis mémorisent des identifiants, pas des noms, des URL ou des droits. Pi gère les accès et la navigation. Désactive **Tuning** dans Plugins pour retirer tous ses effets.

L’apparence utilise les variables de style de Pi et des repères ciblés dans la page, sans télécharger de police ni modifier la préférence de thème native. Le panneau, les réglages des icônes et le dock utilisent les points d’extension des préférences de Pi et de la barre de Coding. Pour aligner les titres, Tuning observe uniquement l’arborescence de la barre latérale et distingue les discussions visibles avec et sans emoji en début de titre. Il ne réécrit ni ne stocke les titres. Les profils v1 existants restent compatibles sans les deux nouvelles options et ne sont pas réécrits à l’ouverture. La largeur cible la disposition des conversations et de la zone de démarrage de Coding. Pi ne fournit pas de barre latérale autonome : le plugin affiche la barre à côté de la zone principale d’origine via un portail React. Coding garde sa propre barre et les applications qui gèrent leur propre cadre (comme la visite guidée) restent inchangées. Une route de message interne, sans session, évite de charger un second champ de saisie et n’apparaît jamais dans la barre d’adresse. Aucune modification du cœur ni interception des clics. Si Coding est désactivé ou si les repères attendus manquent, chaque application conserve sa disposition native. À retester après les mises à jour de Pi.

## Développement local

Dans ce dossier, lance `npm ci --ignore-scripts`, `npm run check`, `npm test` et `npm run test:page`. Les tests du navigateur utilisent un Pi temporaire et Chrome ou Chromium (`CHROMIUM_BIN` si nécessaire). Pour tester les deux panneaux latéraux, tu peux définir `TUNING_COMPANIONS` sur un dossier contenant des copies de confiance des sources `tasks/` et `agents-activity/` sans dépendances de développement. Définis `TUNING_SPACES` sur une copie de confiance des sources de Spaces pour tester le vrai plugin à la place du plugin de test fourni. Définis `TUNING_PULSE` sur une copie de confiance des sources de Pulse pour tester ses lignes d’activité dans la barre regroupée. Définis `TUNING_PREVIOUS` sur une copie de confiance d’une version antérieure pour tester une mise à jour et l’activation de la synchronisation avec des réglages existants. Les copies de test excluent les fichiers npm de développement. Dans le dépôt local, si `package.json` change, lance `npm install --ignore-scripts` et utilise **Appliquer** après avoir vérifié la liste des plugins en attente. Pour installer le dossier local, ouvre **Plugins → Ajouter un plugin**.

Pour renouveler les captures du parcours illustré, lance `PI_ROAM_BROWSER_TESTS=1 node --import @earendil-works/pi-roam/v1/testing/register --test scripts/screenshots.ts`. Le script utilise un Pi temporaire et des exemples fictifs en anglais et en français. Définis `TUNING_GUIDE` sur un dossier de prévisualisation pour vérifier les images avant de remplacer celles de `docs/screenshots/`. Les captures du panneau d’apparence et de la carte Assistant sont indépendantes.

Edikabe · MIT
