# Tuning

[English](README.md)

Personnalise Pi Roam sur cet appareil. Ouvre **ton nom → Vos préférences → Tuning**. Les changements sont immédiats. Utilise les onglets en haut du panneau ou le menu des rubriques sur petit écran.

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

- **Couleur d’accent** : choisis l’une des huit couleurs pour les liens, le focus et les contrôles sélectionnés. Ta couleur reste active quand tu changes de thème. Sélectionne **Suivre le thème** pour retrouver la couleur des miniatures. Les couleurs des dossiers restent indépendantes.
- **Arrondi des coins** : les quatre miniatures montrent le rendu des boutons. Choisis **Pi Roam** (style d’origine), **Droits**, **Adoucis** ou **Arrondis**. Le choix s’applique aux boutons, aux champs de saisie, aux menus, aux lignes sélectionnées dans la barre latérale et aux bulles de tes messages. Les interrupteurs et les éléments qui utilisent leurs propres styles gardent leur forme.
- **Réduire les animations** raccourcit les transitions de mouvement sans masquer les indicateurs d’activité.

## Typographie

Prévisualise tes choix sur des exemples. Choisis la police des README, des notes de version et de l’aide des plugins. **Interface** est sélectionnée par défaut ; **Pi Roam** rétablit la typographie d’origine. Tu peux aussi choisir Système, Avec empattements ou Monospace. Le code garde sa police.

Lorsque Coding est activé, règle séparément la police et la taille des messages des discussions et des libellés de la barre latérale. La zone de saisie, les autres documents et la taille de texte de Pi restent inchangés.

## Discussions

- **Colorer mes messages** : distingue tes messages des réponses grâce à la couleur d’accent.
- **Largeur des conversations** (ordinateur) : choisis **Étroite**, **Par défaut**, **Large** ou **Pleine largeur**. La conversation et la zone de saisie s’adaptent à l’espace disponible dans leur panneau. **Par défaut** conserve la largeur native de Pi.

## Barre latérale

- **Mettre en évidence la discussion active** : ajoute un trait et un fond teinté à sa ligne.
- **Garder la barre latérale dans toutes les applications** (propriétaires, ordinateur) : passe de l’accueil à Tasks, à l’activité des agents, à Plugins, aux ressources autonomes ou aux réglages en gardant la barre de Coding à gauche. Tu peux la redimensionner, la réduire manuellement et revenir à une discussion. Coding mémorise sa largeur et son état réduit ou déployé. Désactiver l’option rétablit la disposition de chaque application sans masquer la barre native de Coding. L’ancien interrupteur de Plugins conserve ton choix et reste accessible dans **Réglages de Global → Ce Pi**.
- **Dossiers de projets** : ouvre **… → Personnaliser le dossier…** sur un projet ou sélectionne-le dans Tuning. Choisis parmi 31 couleurs, 32 icônes qui prennent la couleur du dossier et 240 emoji, ou garde le dossier par défaut. Parcours les 11 catégories ou cherche par nom en français ou en anglais, avec ou sans accents. Les flèches permettent de parcourir la grille ; Entrée ou Espace valide le choix. Tu peux réinitialiser un dossier ou désactiver la fonction sans perdre tes choix. Le nom du projet et l’affichage des autres utilisateurs restent inchangés.

## Raccourcis

- **Menu de commandes** (propriétaires) : appuie sur **⌘K** ou **Ctrl+K**. Recherche un plugin par nom, titre d’origine ou identifiant (par exemple `edikabe.tasks`), ou saisis **Mes plugins** pour parcourir la liste. Le dock n’est pas nécessaire. Désactive **Afficher mes plugins dans le menu de commandes** pour retirer ces commandes.
- **Dock de raccourcis** (ordinateur) : clique sur l’engrenage au-dessus des dossiers, sélectionne une source (Global ou un projet) et ajoute une application ou une ressource disposant d’une vue. Tu peux réordonner ou retirer jusqu’à huit raccourcis. Une ressource indisponible disparaît du dock mais reste retirable dans Tuning. Une liste vidée reste vide. Désactiver le dock conserve la liste.

Par défaut, le dock est activé uniquement pour les propriétaires, avec Tasks, l’activité des agents et Plugins si disponibles. Dans une discussion, Tasks et l’activité des agents s’ouvrent dans leurs panneaux latéraux s’ils sont disponibles ; ailleurs, les applications s’ouvrent en pleine page. Plugins est réservé aux propriétaires. Le dock, le réglage de largeur et la barre ajoutée sont inactifs sous 48 rem.

Le menu suit les plugins personnels actifs, y compris les plugins installés, mais pas ceux fournis avec Pi. Tuning ouvre ses préférences. Les autres entrées ouvrent une application (avec les mêmes panneaux que le dock en discussion), une ressource visible dans l’espace actuel ou héritée d’un parent, ou un espace accessible pouvant en contenir d’autres. Si plusieurs destinations existent, le menu te laisse choisir. Sans destination, la fiche du plugin s’ouvre. Aucune ressource n’est créée.

## Tuning Assistant

Essaie dans une discussion : **« Propose-moi le thème Lagon, une discussion plus large et une icône réseau violette pour mon dossier Homelab. »** L’agent peut chercher des thèmes, des couleurs et des icônes de dossiers, puis afficher une proposition. Il ne peut pas l’appliquer.

[![Aperçu d’une proposition avec Lagon, une discussion plus large et une icône réseau violette. L’arrondi des coins est décoché.](docs/screenshots/assistant-fr.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-fr.png)

1. Compare tes réglages actuels avec la proposition. Décoche les changements qui ne te conviennent pas. Chaque dossier a sa ligne ; la liste des raccourcis se remplace en bloc.
2. **Prévisualiser** essaie les changements cochés sans les enregistrer. Modifie la sélection en direct, choisis **Quitter l’aperçu** ou **Refuser**. Un seul aperçu peut être actif par page. Il s’arrête quand la carte quitte la page.
3. **Appliquer** enregistre uniquement ta sélection, pour toi, dans ce navigateur. **Annuler** reste disponible sur la carte jusqu’à sa fermeture ou la modification d’un des groupes de réglages concernés. Un rechargement recalcule la comparaison sans reprendre ta décision.

Dans **Tuning → Assistant**, les propositions d’apparence, de typographie, de dossiers, de discussions et de barre latérale sont autorisées par défaut. Les raccourcis, le menu de commandes et les réinitialisations demandent une activation préalable. Une réinitialisation proposée détaille chaque changement, respecte ces limites et ne modifie jamais les autorisations de l’Assistant. La carte ne propose que les cibles et les réglages accessibles. Les restrictions liées au propriétaire et à la taille de l’écran restent valables.

**Discussion partagée :** tous ses lecteurs peuvent voir la proposition, y compris les identifiants fournis à l’outil. Pour une proposition sensible, utilise une discussion privée. Le navigateur de chaque lecteur calcule sa propre comparaison. Tuning ne transmet ni tes préférences actuelles, ni tes cases cochées, ni tes aperçus, ni tes décisions à l’agent ou aux autres lecteurs.

Les réglages d’outils des agents de l’espace contrôlent `list_themes`, `list_colors`, `list_icons` et `propose` indépendamment de tes autorisations locales. Une proposition peut contenir jusqu’à dix dossiers de projets ou huit raccourcis, dans la limite de 1 024 caractères JSON. Fractionne les demandes plus longues. La réponse de l’outil indique uniquement si la proposition est valide, pas ce que tu as choisi.

## Réinitialisation et mise à jour

Dans Apparence ou Typographie, **Rétablir l’apparence par défaut** réinitialise uniquement le thème, l’accent, la typographie, l’arrondi des coins, les animations et les deux mises en évidence. **Réinitialiser tout Tuning** réinitialise aussi les dossiers, les raccourcis, le menu de commandes, la largeur des discussions, les réglages de la barre latérale et les autorisations locales de l’Assistant. Les deux actions demandent confirmation. La mise à jour depuis la 0.5.0 ou la 0.6.0 conserve tes réglages.

**Mise à jour depuis la 0.4.0 :** pour éviter une erreur de l’ancienne version à sa fermeture, ferme les pages Pi Roam avant l’application de la mise à jour, puis rouvre-les. Si la page était ouverte, recharge-la après la mise à jour. La 0.5.0 corrige ce problème pour les prochains rechargements à chaud.

## Compatibilité et confidentialité

Testé avec Pi Roam 1.12.0. Nécessite Chrome, Harness et Transcript (`pi.chrome`, `pi.harness`, `pi.transcript`). Le serveur gère les interrupteurs d’outils natifs de Pi. Le worker fournit les catalogues et les propositions, sans gérer de profil de réglages. Le navigateur conserve les préférences versionnées par personne, y compris le choix de la barre latérale fait en 0.1.0. Les raccourcis mémorisent des identifiants, pas des noms, des URL ou des droits. Pi gère les accès et la navigation. Désactive **Tuning** dans Plugins pour retirer tous ses effets.

L’apparence utilise les variables de style de Pi et des repères ciblés dans la page, sans télécharger de police ni modifier la préférence de thème native. Le panneau, les dossiers et le dock utilisent les points d’extension des préférences de Pi et de la barre de Coding. La largeur cible la disposition des conversations et de la zone de démarrage de Coding. Pi ne fournit pas de barre latérale autonome : le plugin affiche la barre à côté de la zone principale d’origine via un portail React. Coding garde sa propre barre et les applications qui gèrent leur propre cadre (comme la visite guidée) restent inchangées. Une route de message interne, sans session, évite de charger un second champ de saisie et n’apparaît jamais dans la barre d’adresse. Aucune modification du cœur ni interception des clics. Si Coding est désactivé ou si les repères attendus manquent, chaque application conserve sa disposition native. À retester après les mises à jour de Pi.

## Développement local

Dans ce dossier, lance `npm ci --ignore-scripts`, `npm run check`, `npm test` et `npm run test:page`. Les tests du navigateur utilisent un Pi temporaire et Chrome ou Chromium (`CHROMIUM_BIN` si nécessaire). Pour tester les deux panneaux latéraux, tu peux définir `TUNING_COMPANIONS` sur un dossier contenant des copies de confiance des sources `tasks/` et `agents-activity/` sans dépendances de développement. Définis `TUNING_PREVIOUS` sur une copie de confiance d’une version antérieure pour tester la mise à jour de la partie web avec reprise des réglages. Les copies de test excluent les fichiers npm de développement. Dans le dépôt local, si `package.json` change, lance `npm install --ignore-scripts` et utilise **Appliquer** après avoir vérifié la liste des plugins en attente. Pour installer le dossier local, ouvre **Plugins → Ajouter un plugin**.

Edikabe · MIT
