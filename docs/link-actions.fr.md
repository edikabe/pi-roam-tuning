# Actions des liens v1

[English](link-actions.md) · [Guide](guide-utilisateur.md#terminal-et-liens)

Tuning gère un seul menu contextuel facultatif. Il ne remplace pas la disposition des panneaux de Pi et ne requiert aucun autre plugin. Chaque plugin reste autonome et écoute son panneau ou sa discussion, sans dépendance commune.

1. À la réception du CustomEvent `edikabe.tuning.link-actions.v1` qui remonte depuis un lien éligible, vérifie la cible, le périmètre, l’URL, les droits et la ressource active. Réponds immédiatement avec `event.detail.add({id, group, label, token, icon, run})` si `add` est une fonction. N’ouvre rien pendant la collecte.
2. Utilise un identifiant unique avec des points, comme `example.viewer.open`, un libellé traduit en texte brut, le groupe `handler` ou `placement` et une fonction `run` sans argument. Icônes facultatives : `bolt`, `island`, `right`, `bottom`. Si l’identité de la ressource compte, fournis un `token` opaque de type chaîne. Les identifiants en double sont ignorés. Avant l’action, Tuning revérifie le lien et relance la collecte. Seule la nouvelle action de mêmes identifiant, groupe et jeton peut s’exécuter. Revérifie après toute opération asynchrone. Ne conserve pas l’événement et ne stocke pas les URL.
3. Pour l’ouverture automatique, interroge le lien avec `link.dispatchEvent(new CustomEvent("edikabe.tuning.link-preference.v1", { bubbles: true, cancelable: true }))`. Si le résultat est faux, laisse passer le clic initial. Ignore les clics marqués `edikabeTuningNativeV1 === true` (Ouvrir normalement) et les événements déjà annulés, y compris les menus contextuels. Ces messages DOM ne donnent aucun droit.

Pour tester le retour aux réglages précédents, définis `TUNING_LINK_PREVIOUS` sur le dossier fiable de référence et lance `npm run test:page` avec Chrome disponible. L’essai utilise uniquement des copies temporaires.
