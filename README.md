# Santé

Ma page santé : https://sebmgn.github.io/carnet-sport/ (l'ancien « Carnet d'effort », même adresse).

Chaque jour : une note de nutrition de 1 (pas bien, rouge) à 5 (très bien, vert foncé) et le sport fait. Un onglet fait le récap de la semaine, un autre celui de l'année.

- `index.html` : la page. `semaine.js` : les calculs partagés entre la page et les mails ; augmenter `?v=` dans `index.html` quand ce fichier change.
- `outils/mail.mjs` : écrit le rappel du soir et le récap de la semaine (l'envoi est fait par une tâche programmée).
- Les données vont dans le dépôt `donnees-sport`, fichier `donnees/carnet.json`. La note du jour y est rangée sous `days[date].v.nutrition`.
- Liens directs : `#jour=AAAA-MM-JJ` et `#semaine=AAAA-MM-JJ`.
