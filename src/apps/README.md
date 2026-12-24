# Applis du bureau

Une appli = un dossier. `app.mjs` suffit pour qu'elle apparaisse sur le bureau, dans le menu démarrer et dans la barre des tâches.

```js
export default {
  order: 55,            // place sur le bureau (de 10 en 10)
  name: "Mon appli",
  width: 560,           // facultatif : taille d'ouverture, en pixels
  height: 700,
  icon: `<path …/>`,    // dessin SVG de 48 × 48 ; dégradés url(#g-blue), #g-gold, #g-grey et #g-green
  html: (ctx) => `…`,   // contenu simple, écrit dans la fenêtre
  // ou une page à part, chargée à l'ouverture de la fenêtre :
  page: { className: "ma", root: "ma-app", css: "ma.css", description: "Pour les liens partagés." },
};
```

- `html` : un `desk.js` facultatif est ajouté au script du bureau (il partage sa portée).
- `page` : `main.js` remplit `#<root>`. Tous les `.js`, `.css` et `.mp3` du dossier vont dans `docs/<id>/`, avec `vendor/<id>/` s'il existe.
- `images/` : ses `.webp` vont dans `docs/<id>/`.
- `_commun/profil.js` : projets, CV et coordonnées, pour les fenêtres et le terminal. Un nouveau projet s'ajoute là seulement.
- `_commun/app.js` : `followDesk()` suit le thème et dit quand la fenêtre est cachée ; `ask()` remplace `confirm()`.
- Garder les règles du jeu dans un fichier sans accès à la page (`game.js`, `damier.js`, `donjon.js`) : il se teste avec `node --test`.

Puis `npm run build`, et une vérification dans `scripts/test-jeux.mjs`.
