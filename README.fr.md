# Tuning

[English](README.md) · [Feuille de route (en anglais)](https://github.com/edikabe/pi-roam-tuning/blob/main/ROADMAP.md)

Ouvre **ton nom → Vos préférences → Tuning**. Utilise les onglets ou le menu des rubriques sur petit écran. Tes réglages restent dans ce navigateur tant que tu n’as pas activé la synchronisation pour ton compte Pi.

[![Voir le panneau de réglages de Tuning : thème Lavande, couleurs d’accent et arrondi des coins.](docs/screenshots/settings-fr.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/settings-fr.png)

## Synchronisation entre appareils

1. Sur l’appareil que tu as déjà personnalisé, ouvre **Tuning → Synchro** dans **le même navigateur et le même profil**. Vérifie tes réglages avant de continuer. Si tu ne vois que les valeurs par défaut, vérifie l’adresse de Pi et le profil du navigateur. Un navigateur vierge ne peut pas lancer la synchronisation avec les valeurs par défaut.
2. Choisis **Synchroniser depuis ce navigateur** et confirme avec **Enregistrer et synchroniser**. Ouvrir une page, mettre à jour Tuning ou consulter une proposition n’envoie jamais tes réglages locaux au serveur.
3. Sur tes autres appareils, connecte-toi au **même compte sur le même serveur Pi**. Ils récupèrent automatiquement ton profil, sans deuxième import. Le panneau indique **Synchronisé avec ton compte Pi**.

L’apparence, les polices, le style des dossiers et des espaces, la largeur des discussions, les mises en évidence, l’interrupteur de la barre latérale, les raccourcis et le menu de commandes se synchronisent dans les deux sens. L’affichage dépend toujours de la taille de l’écran et de tes droits. Les autorisations de l’Assistant restent propres à chaque navigateur. Les aperçus, sélections et décisions restent sur la page.

Attends la fin d’un enregistrement avant de modifier les réglages sur un autre appareil. Pi enregistre le profil entier : deux modifications simultanées depuis des appareils différents peuvent s’écraser. Si Pi ne confirme pas l’enregistrement, vérifie tes réglages après reconnexion et réessaie.

**Arrêter la synchronisation partout** demande confirmation. Cette action efface le profil du serveur et rétablit les anciens réglages de chaque navigateur, s’ils sont encore disponibles. Les changements effectués pendant la synchronisation ne sont **pas** recopiés dans le stockage local. La synchronisation ne conserve pas d’historique.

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

## Barre latérale

- **Mettre en évidence la discussion active** : ajoute un trait et un fond teinté à sa ligne.
- **Garder la barre latérale dans toutes les applications** (propriétaires, ordinateur) : passe de l’accueil à Tasks, à l’activité des agents, à Plugins, aux ressources autonomes ou aux réglages en gardant la barre de Coding à gauche. Tu peux la redimensionner, la réduire manuellement et revenir à une discussion. Coding mémorise sa largeur et son état réduit ou déployé. Désactiver l’option rétablit la disposition de chaque application sans masquer la barre native de Coding. L’ancien interrupteur de Plugins conserve ton choix et reste accessible dans **Réglages de Global → Ce Pi**.
- **Dossiers de projets** : ouvre **… → Personnaliser le dossier…** sur un projet ou sélectionne-le dans Tuning.
- **Espaces et sous-espaces** : si tu utilises le plugin facultatif Spaces (`edikabe.spaces`), ouvre **… → Personnaliser l’espace…**. Dans Tuning, repère la mention **Espace ·** suivie du chemin. **Réinitialiser le style de cet espace** rétablit l’icône d’origine sans modifier les sous-espaces.

La palette est la même pour les deux : 31 couleurs, 32 icônes teintables et 240 emoji. Parcours les 11 catégories ou cherche par nom en français ou en anglais, avec ou sans accents. Les flèches permettent de parcourir la grille ; Entrée ou Espace valide le choix. Tu peux teinter l’icône d’origine ou désactiver la personnalisation sans perdre tes choix. Ni les noms ni l’affichage des autres utilisateurs ne changent.

### Icônes et alignement des titres

Dans **Barre latérale**, ces deux options sont activées par défaut pour les propriétaires et désactivées pour les autres utilisateurs. Elles se synchronisent indépendamment. Désactive l’une ou l’autre pour retrouver le comportement de Pi.

- **Toujours afficher les chevrons des dossiers et espaces** : à la souris ou au trackpad, la flèche reste à côté de l’icône, même sans survol. Clique sur la flèche ou l’icône pour déplier ou replier la ligne.
- **Aligner les titres des discussions** : sur ordinateur, tablette et téléphone, les titres commencent dans la même colonne que les noms des dossiers et des ressources de même niveau. Un éventuel emoji occupe la colonne des icônes. Sans emoji, cet emplacement reste libre. Les discussions épinglées suivent le même alignement que celles de Global. Les titres, les liens et l’imbrication ne changent pas.

Sur écran tactile sans survol, dès qu’un espace ou un dossier personnalisé est visible, la barre latérale affiche les icônes et aligne les noms des deux types de lignes. Touche le chevron ou l’icône pour déplier ou replier la ligne. Quand toutes les ressources sont affichées, le chevron des discussions reste visible sur écran tactile. À la souris, il apparaît au survol, au focus clavier ou tant que la discussion est dépliée.

## Raccourcis

- **Menu de commandes** (propriétaires) : appuie sur **⌘K** ou **Ctrl+K**. Recherche un plugin par nom, titre d’origine ou identifiant (par exemple `edikabe.tasks`), ou saisis **Mes plugins** pour parcourir la liste. Le dock n’est pas nécessaire. Désactive **Afficher mes plugins dans le menu de commandes** pour retirer ces commandes.
- **Dock de raccourcis** (ordinateur) : clique sur l’engrenage au-dessus des dossiers, sélectionne une source (Global ou un projet) et ajoute une application ou une ressource disposant d’une vue. Tu peux réordonner ou retirer jusqu’à huit raccourcis. Une ressource indisponible disparaît du dock mais reste retirable dans Tuning. Une liste vidée reste vide. Désactiver le dock conserve la liste.

Par défaut, le dock est activé uniquement pour les propriétaires, avec Tasks, l’activité des agents et Plugins si disponibles. Dans une discussion, Tasks et l’activité des agents s’ouvrent dans leurs panneaux latéraux s’ils sont disponibles ; ailleurs, les applications s’ouvrent en pleine page. Plugins est réservé aux propriétaires. Le dock, le réglage de largeur et la barre ajoutée sont inactifs sous 48 rem.

Le menu suit les plugins personnels actifs, y compris les plugins installés, mais pas ceux fournis avec Pi. Tuning ouvre ses préférences. Les autres entrées ouvrent une application (avec les mêmes panneaux que le dock en discussion), une ressource visible dans l’espace actuel ou héritée d’un parent, ou un espace accessible pouvant en contenir d’autres. Si plusieurs destinations existent, le menu te laisse choisir. Sans destination, la fiche du plugin s’ouvre. Aucune ressource n’est créée.

## Tuning Assistant

Essaie dans une discussion : **« Propose-moi le thème Lagon, une discussion plus large et une icône réseau violette pour mon dossier Homelab. »** L’agent peut chercher des thèmes, des couleurs et des icônes pour les dossiers et les espaces, puis afficher une proposition. Il ne peut pas l’appliquer.

[![Aperçu d’une proposition avec Lagon, une discussion plus large et une icône réseau violette. L’arrondi des coins est décoché.](docs/screenshots/assistant-fr.png)](https://github.com/edikabe/pi-roam-tuning/blob/main/docs/screenshots/assistant-fr.png)

1. Compare tes réglages actuels avec la proposition. Décoche les changements qui ne te conviennent pas. Chaque dossier ou espace a sa ligne ; la liste des raccourcis se remplace en bloc.
2. **Prévisualiser** essaie les changements cochés sans les enregistrer. Modifie la sélection en direct, choisis **Quitter l’aperçu** ou **Refuser**. Un seul aperçu peut être actif par page. Il s’arrête quand la carte quitte la page.
3. **Appliquer** enregistre uniquement ta sélection. Si la synchronisation est active, appliquer et annuler mettent à jour tous tes appareils. **Annuler** reste disponible sur la carte jusqu’à sa fermeture ou la modification d’un des groupes de réglages concernés. Un rechargement recalcule la comparaison sans reprendre ta décision.

Dans **Tuning → Assistant**, les propositions d’apparence, de typographie, de dossiers et d’espaces, de discussions et de barre latérale sont autorisées par défaut. Les raccourcis, le menu de commandes et les réinitialisations demandent une activation préalable. Une réinitialisation proposée détaille chaque changement, respecte ces limites et ne modifie jamais les autorisations de l’Assistant. La carte ne propose que les cibles et les réglages accessibles. Les restrictions liées au propriétaire et à la taille de l’écran restent valables.

**Discussion partagée :** tous ses lecteurs peuvent voir la proposition, y compris les identifiants fournis à l’outil. Pour une proposition sensible, utilise une discussion privée. Le navigateur de chaque lecteur calcule sa propre comparaison. Tuning ne transmet ni tes préférences actuelles, ni tes cases cochées, ni tes aperçus, ni tes décisions à l’agent ou aux autres lecteurs.

Les réglages d’outils des agents de l’espace contrôlent `list_themes`, `list_colors`, `list_icons` et `propose` indépendamment de tes autorisations locales. Une proposition peut contenir jusqu’à dix dossiers et espaces au total (`folders`) ou huit raccourcis, dans la limite de 1 024 caractères JSON. Fractionne les demandes plus longues. La réponse de l’outil indique uniquement si la proposition est valide, pas ce que tu as choisi.

## Réinitialisation et mise à jour

Dans Apparence ou Typographie, **Rétablir l’apparence par défaut** réinitialise uniquement le thème, l’accent, la typographie, l’arrondi des coins, les animations et les deux mises en évidence. **Réinitialiser tout Tuning** réinitialise aussi le style des dossiers et des espaces, les raccourcis, le menu de commandes, la largeur des discussions, les réglages de la barre latérale et les autorisations locales de l’Assistant. Les deux actions demandent confirmation. Si la synchronisation est active, la réinitialisation concerne tout le profil sans désactiver la synchronisation. Seules les autorisations de l’Assistant de ce navigateur peuvent être réinitialisées. La mise à jour depuis la 0.5.0, la 0.6.0 ou la 0.7.0 conserve les réglages du navigateur.

**Mise à jour depuis la 0.4.0 :** pour éviter une erreur de l’ancienne version à sa fermeture, ferme les pages Pi Roam avant l’application de la mise à jour, puis rouvre-les. Si la page était ouverte, recharge-la après la mise à jour. La 0.5.0 corrige ce problème pour les prochains rechargements à chaud.

## Compatibilité et confidentialité

Testé avec Pi Roam 1.12.0. Nécessite `pi.chrome`, `pi.harness`, `pi.preferences` et `pi.transcript`. Pi conserve le profil facultatif (`edikabe.tuning.profile`, schéma v1) par personne connectée, pas par espace. Le worker fournit les catalogues et les propositions, sans accès au profil. Les réglages du navigateur restent distincts, y compris le choix de la barre latérale fait en 0.1.0. Les raccourcis mémorisent des identifiants, pas des noms, des URL ou des droits. Pi gère les accès et la navigation. Désactive **Tuning** dans Plugins pour retirer tous ses effets.

L’apparence utilise les variables de style de Pi et des repères ciblés dans la page, sans télécharger de police ni modifier la préférence de thème native. Le panneau, les réglages des icônes et le dock utilisent les points d’extension des préférences de Pi et de la barre de Coding. Pour aligner les titres, Tuning observe uniquement l’arborescence de la barre latérale et distingue les discussions visibles avec et sans emoji en début de titre. Il ne réécrit ni ne stocke les titres. Les profils v1 existants restent compatibles sans les deux nouvelles options et ne sont pas réécrits à l’ouverture. La largeur cible la disposition des conversations et de la zone de démarrage de Coding. Pi ne fournit pas de barre latérale autonome : le plugin affiche la barre à côté de la zone principale d’origine via un portail React. Coding garde sa propre barre et les applications qui gèrent leur propre cadre (comme la visite guidée) restent inchangées. Une route de message interne, sans session, évite de charger un second champ de saisie et n’apparaît jamais dans la barre d’adresse. Aucune modification du cœur ni interception des clics. Si Coding est désactivé ou si les repères attendus manquent, chaque application conserve sa disposition native. À retester après les mises à jour de Pi.

## Développement local

Dans ce dossier, lance `npm ci --ignore-scripts`, `npm run check`, `npm test` et `npm run test:page`. Les tests du navigateur utilisent un Pi temporaire et Chrome ou Chromium (`CHROMIUM_BIN` si nécessaire). Pour tester les deux panneaux latéraux, tu peux définir `TUNING_COMPANIONS` sur un dossier contenant des copies de confiance des sources `tasks/` et `agents-activity/` sans dépendances de développement. Définis `TUNING_SPACES` sur une copie de confiance des sources de Spaces pour tester le vrai plugin à la place du plugin de test fourni. Définis `TUNING_PREVIOUS` sur une copie de confiance d’une version antérieure pour tester une mise à jour et l’activation de la synchronisation avec des réglages existants. Les copies de test excluent les fichiers npm de développement. Dans le dépôt local, si `package.json` change, lance `npm install --ignore-scripts` et utilise **Appliquer** après avoir vérifié la liste des plugins en attente. Pour installer le dossier local, ouvre **Plugins → Ajouter un plugin**.

Edikabe · MIT
