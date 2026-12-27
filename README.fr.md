# Tuning

[English](README.md)

Garde la barre latérale de Coding à côté de **Plugins**. Consulte la liste et les fiches des plugins, puis clique sur une discussion à gauche. Tu peux redimensionner ou réduire la barre comme d’habitude. Coding conserve ses réglages de largeur, les dossiers repliés et le mode compact. La position de défilement peut se réinitialiser quand tu changes d’application.

## Utilisation

Activé par défaut pour les propriétaires sur ordinateur. Pour le couper sur cet appareil, ouvre **Réglages de Global → Ce Pi → Garder la barre latérale dans Plugins**. Pour retirer toute la personnalisation, désactive **Tuning** dans Plugins. Rien ne change en affichage mobile (moins de 48 rem).

## Compatibilité

Testé avec Pi Roam 1.12.0. Interface uniquement : pas de code serveur, de worker ni d’outils pour les agents. Tuning mémorise un interrupteur par utilisateur sur cet appareil. Il ne modifie pas les fichiers de Pi Roam, n’intercepte pas les clics et ne remplace pas la page Plugins.

Pi Roam ne fournit pas de barre latérale autonome avec ses données. Le plugin affiche Coding à côté de Plugins via un portail React. Une route de message interne, sans session, laisse vide la zone principale de Coding sans charger de champ de saisie. Elle n’est jamais envoyée à la barre d’adresse. Seule la barre latérale est visible. L’intégration dépend de la structure de la page et du routage de Coding. Si Coding est absent ou si les repères attendus manquent, la page Plugins d’origine reste disponible. À retester après les mises à jour de Pi Roam.

## Développement local

Dans ce dossier, lance `npm ci --ignore-scripts`, `npm run check`, `npm test` et `npm run test:page`. Les tests du navigateur utilisent un Pi temporaire et Chrome ou Chromium (`CHROMIUM_BIN` si nécessaire). Pour installer le dossier comme source locale, ouvre **Plugins → Ajouter un plugin**.

Edikabe · MIT
