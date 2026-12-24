# Applis du bureau

Une appli = un dossier. `app.mjs` suffit pour qu'elle apparaisse sur le bureau, dans le menu démarrer et dans la barre des tâches.

## Créer une appli

1. Créer `src/apps/<id>/app.mjs` :

   ```js
   export default {
     order: 55,            // place sur le bureau (de 10 en 10)
     name: "Mon appli",
     width: 560,           // facultatif : taille d'ouverture, en pixels
     height: 700,
     icon: `<path …/>`,    // dessin SVG de 48 × 48 ; dégradés url(#g-blue), #g-gold, #g-grey et #g-green
     html: (ctx) => `…`,   // contenu simple, écrit dans la fenêtre
     // ou une page à part, chargée à l'ouverture de la fenêtre :
     page: { className: "ma", root: "ma-app", css: "ma.css", description: "Pour les liens partagés." }, // et connect: ["https://…"] si elle interroge un autre site
   };
   ```

2. Ajouter le code, selon le genre d'appli :

   | Genre | Fichiers | Exemple |
   |---|---|---|
   | `html` | `desk.js`, facultatif, ajouté au script du bureau (il partage sa portée) | `nouveau/` |
   | `page` | `main.js` remplit `#<root>` ; le contenu du dossier est copié dans `docs/<id>/` | `dames/` |

3. Dessiner son icône (64 × 64) dans chaque jeu de `src/icons/`, sous l'id de l'appli.
4. Lancer `npm run build`, puis `npm run serve` pour l'essayer.
5. Ajouter une vérification dans `scripts/test-jeux.mjs`, et l'appli au tableau du [README](../../README.md).

## Fichiers copiés dans `docs/<id>/`

- Pour une appli `page` : les `.js` (sauf `desk.js`), `.css`, `.mp3`, `.wasm`, `.webp`, `.txt` et `.md` du dossier, et ceux de
  `vendor/<id>/` s'il existe.
- Pour toutes : les images `.webp` de `images/`.

## Code commun (`_commun/`)

- `profil.js` : projets, CV et coordonnées, pour les fenêtres et le terminal. Un nouveau projet s'ajoute là seulement.
- `app.js` : `followDesk()` suit le thème et dit quand la fenêtre est cachée ; `ask()` remplace `confirm()`.

Garder les règles d'un jeu dans un fichier sans accès à la page (`game.js`, `damier.js`, `donjon.js`) : il se teste avec
`node --test`.
