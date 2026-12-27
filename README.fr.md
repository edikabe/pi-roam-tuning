# Tuning

[English](README.md)

Personnalise Pi Roam sur cet appareil. Ouvre **ton nom → Vos préférences → Tuning**. Les changements sont immédiats. Choisis **Rétablir les réglages par défaut** et confirme pour réinitialiser uniquement Tuning.

## Ce que tu peux régler

- **Garder la barre latérale dans toutes les applications** (propriétaires, ordinateur) : passe de l’accueil à Tasks, à l’activité des agents, à Plugins, aux ressources autonomes ou aux réglages en gardant la barre de Coding à gauche. Tu peux la redimensionner, la réduire manuellement et revenir à une discussion. Coding mémorise sa largeur et son état réduit ou déployé. Désactiver l’option rétablit la disposition de chaque application sans masquer la barre native de Coding. L’ancien interrupteur de Plugins conserve ton choix et reste accessible dans **Réglages de Global → Ce Pi**.
- **Dossiers de projets** : ouvre **… → Personnaliser le dossier…** sur un projet ou sélectionne-le dans Tuning. Choisis une couleur, une icône ou les deux. Tu peux réinitialiser un dossier ou désactiver la fonction sans perdre tes choix. Le nom du projet et l’affichage des autres utilisateurs restent inchangés.
- **Largeur des conversations** (ordinateur) : choisis **Étroite**, **Par défaut**, **Large** ou **Pleine largeur**. La conversation et la zone de saisie s’adaptent à l’espace disponible dans leur panneau. **Par défaut** conserve la largeur native de Pi.
- **Dock de raccourcis** (ordinateur) : clique sur l’engrenage au-dessus des dossiers, sélectionne une source (Global ou un projet) et ajoute une application ou une ressource disposant d’une vue. Tu peux réordonner ou retirer jusqu’à huit raccourcis. Une ressource indisponible disparaît du dock mais reste retirable dans Tuning. Une liste vidée reste vide. Désactiver le dock conserve la liste.

Par défaut, le dock est activé uniquement pour les propriétaires, avec Tasks, l’activité des agents et Plugins si disponibles. Dans une discussion, Tasks et l’activité des agents s’ouvrent dans leurs panneaux latéraux s’ils sont disponibles ; ailleurs, les applications s’ouvrent en pleine page. Plugins est réservé aux propriétaires. Le dock, le réglage de largeur et la barre ajoutée sont inactifs sous 48 rem.

## Compatibilité et confidentialité

Testé avec Pi Roam 1.12.0. Interface uniquement : pas de code serveur, de worker ni d’outils pour les agents. Le navigateur conserve les préférences versionnées par personne, y compris le choix de la barre latérale fait en 0.1.0. Les raccourcis mémorisent des identifiants, pas des noms, des URL ou des droits. Pi gère les accès et la navigation. Désactive **Tuning** dans Plugins pour retirer tous ses effets.

Le panneau, les dossiers et le dock utilisent les points d’extension des préférences de Pi et de la barre de Coding. La largeur cible la disposition des conversations et de la zone de démarrage de Coding. Pi ne fournit pas de barre latérale autonome : le plugin affiche la barre à côté de la zone principale d’origine via un portail React. Coding garde sa propre barre et les applications qui gèrent leur propre cadre (comme la visite guidée) restent inchangées. Une route de message interne, sans session, évite de charger un second champ de saisie et n’apparaît jamais dans la barre d’adresse. Aucune modification du cœur ni interception des clics. Si Coding est désactivé ou si les repères attendus manquent, chaque application conserve sa disposition native. À retester après les mises à jour de Pi.

## Développement local

Dans ce dossier, lance `npm ci --ignore-scripts`, `npm run check`, `npm test` et `npm run test:page`. Les tests du navigateur utilisent un Pi temporaire et Chrome ou Chromium (`CHROMIUM_BIN` si nécessaire). Pour tester les deux panneaux latéraux, tu peux définir `TUNING_COMPANIONS` sur un dossier contenant des copies de confiance des sources `tasks/` et `agents-activity/` sans dépendances de développement. Définis `TUNING_PREVIOUS` sur une copie de confiance de la 0.1.0 ou de la 0.2.0 pour tester la mise à jour via **Vérifier à nouveau**. Pour installer le dossier local, ouvre **Plugins → Ajouter un plugin**.

Edikabe · MIT
