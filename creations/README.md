# Mes créations

Un dossier par création (`creations/<slug>/`) et une liste, `creations.json`, qui alimente l'accueil.
`npm run validate` (et chaque `build`) refuse un champ ou un export mal écrit, avec le nom du fichier.

```
creations/
  creations.json     { slug, type, titre, title, annee, marque, modele, moteur, statut, resume_fr, resume_en, cree }
  <slug>/
    SOURCES.md       sources et limites
    model.mjs        valeurs, GEOMETRY (ordre des modules), FIGURE (textes de la page)
    geometry/*.mjs   dessin : export function build(ctx)
    parts/           _systems.json, _order.json, une fiche JSON par système
```

- `cree` : date de création (`AAAA-MM-JJ`), montrée dans le calendrier de l'accueil. Obligatoire à la publication, jamais changée ensuite.
- `statut` : `en préparation` (carte grisée, sans lien) ou `publié`.
- `type` : absent = véhicule (NIV, magasins). Autre valeur (`corps`, `ordinateur`…) : ni NIV, et pas de magasins sauf ceux que
  `model.mjs` déclare (`STORES`).
- Le **dessin** ne dépend pas du type : isométrique pour n'importe quel sujet ; planches seulement si `model.mjs` exporte `PANELS`.

## Avant de dessiner

Suivre la procédure « Nouveau modèle » de [CLAUDE.md](../CLAUDE.md#nouveau-modèle). Le sous-agent `collect-data` écrit d'abord
`data/research/<slug>.md`, avec des sources lues et vérifiées.

## Dessin isométrique (tout sujet)

Dessiné par le sous-agent `anatomy`. Les modules de `geometry/` utilisent les outils de `src/ctx.mjs` (`box`, `cylV`, `prism`,
`rod`, `route`…). `locomotive-hall/` et `montre-mecanique/` servent d'exemples animés, `tour-gaming/` d'exemple immobile.

| Export de `model.mjs` | Rôle |
|---|---|
| `SIZE` | **obligatoire** : `{ length, width, height }`, en unités du dessin (un véhicule exporte plutôt `CAR` et `TIRE`) |
| `GEOMETRY` | **obligatoire** : modules de `geometry/`, dans l'ordre d'appel |
| `FIGURE` | **obligatoire** : `title`, `corner`, `label`, `footprint` ; `whole` (nom de l'ensemble) est facultatif |
| `CAMERA` | autre angle de vue |
| `PAINT` | vraie couleur d'une pièce (`data-paint`, `src/page/page.css`) |
| `WHOLE` | pièces en plusieurs exemplaires que la fiche garde entières |
| `FLOWS` | parcours sous la figure : un nom et des étapes `[texte, [ids]]` |
| `STORES`, `BUY` | magasins et pièces à acheter ; les autres fiches disent avec quoi elles viennent (`included`) |
| `drive`, `THROTTLE`, `readout(state, angle)` | curseur d'animation, son nom et le texte affiché |
| `motion(angle)`, `MOTION` | mouvement de ce qui est dessiné dans `ctx.move(clé, pivot, dessin)` ; demandent `drive` |

- `ctx.move` ne fait que des translations et des rotations dans le plan vertical (x, z) : dresser les pièces tournantes face à y.
- `freeRpm`, rendu par `drive`, plafonne le second angle passé à `motion`, pour les pièces trop rapides à l'œil.
- `drive`, `motion`, `readout` et `pinOf` sont recopiées telles quelles dans la page : elles ne lisent que leurs arguments et
  les constantes déjà dans la page (`ENGINE`, `DRIVE`, `TIRE`, `MOTION` ; voir le début de `src/page/live.js`).

Puis `npm run build`, `check`, `audit`, `lines` et `preview`.

## Dessin en planches (le vivant)

Prendre `corps-humain/` pour modèle : `model.mjs` exporte `PANELS`, `CELL`, `COLUMNS`, `SILHOUETTE`, `GEOMETRY` et `FIGURE` ;
les modules dessinent avec `g.on` et `g.shape` (`src/plan.mjs`). Puis `npm run build`, `check` et `preview`.

## Construire un véhicule de la file

`npm run add` crée l'entrée « en préparation » de `creations.json` et sa configuration
(`data/configurations/<id>.json`, champ `configuration` de l'entrée). Lancée au terminal, elle ouvre ensuite Claude Code
(s'il est installé) pour la construction ([options](../services/README.md)) ; sinon, lui demander « construis `<slug>` » :

1. **Compléter la configuration.** Demander au propriétaire les champs restés à `null` (ou le laisser relancer
   `npm run add` avec les options). Ne rien deviner, ne pas demander le NIV.
2. **Gabarit** (agent principal) : `npm run new-creation -- <slug>` ; le titre et l'entrée de la file sont gardés.
3. **En parallèle**, au plus deux sous-agents, jamais sur les mêmes fichiers :
   - `anatomy` : `creations/<slug>/geometry/` et `parts/`. Dessin **complet** : dresser d'abord l'inventaire de toutes
     les pièces de la variante exacte, système par système, dont les pièces d'entretien et d'usure (plaquettes, bougies,
     filtres, courroies, pompe à eau, thermostat, capteurs, roulements, rotules, bagues, ampoules, balais), la caisse,
     l'éclairage et l'habitacle ; comparer au dessin et nommer chaque pièce absente avec sa raison ;
   - `collect-data` : d'abord `data/research/<slug>.md` (sources lues et vérifiées), puis `data/specs/<id>.json`, `data/recalls/<id>.json`, `data/sources.json`, avec la source et la date de
     chaque valeur ; une valeur introuvable reste `indisponible`.
4. **Agent principal :** remplir `model.mjs` (valeurs sourcées), mettre `"drawing": "<slug>"` dans la configuration,
   puis construire et vérifier (étape 4 ci-dessous).
5. **Validation par le propriétaire**, puis publication (étape 5). Le `push` attend son accord.

## Créer un véhicule à la main

1. **Gabarit** : `npm run new-creation -- <slug> "<Titre>"` (ex. : `npm run new-creation -- civic-2019 "Honda Civic 2019"`).
   Le slug ne prend que des minuscules, des chiffres et des tirets. Le script crée `creations/<slug>/` (un plancher
   simple qui se construit déjà) et ajoute le véhicule à `creations.json` avec le statut « en préparation » :
   la galerie montre une carte grisée, sans lien.
2. **Géométrie** : remplir `model.mjs` avec les vraies valeurs, puis dessiner dans `geometry/` (un module par système,
   listé dans `GEOMETRY`, dans l'ordre d'appel). La `geometry/` d'un véhicule publié sert d'exemple.
   Construire et regarder : `node build.mjs --light --creation <slug>` → `docs/<slug>/index.html`
   (et sans `--light` pour `docs/<slug>/dark.html`).
3. **Pièces** : une fiche par pièce dessinée dans `parts/<système>.json`, les systèmes dans `_systems.json`,
   l'ordre de la légende dans `_order.json`. Ne jamais inventer un prix (voir son `parts/README.md`).
4. **Vérifier** :
   - `node scripts/check-parts.mjs <slug>` : chaque pièce dessinée a sa fiche, et l'inverse ;
   - `node build.mjs --creation <slug> --audit` et `node build.mjs --light --creation <slug> --audit` : 0 problème ;
   - `node scripts/lines.mjs docs/<slug>/index.html` et `docs/<slug>/dark.html` : 0 extrémité flottante.
5. **Publier** : passer `"statut": "publié"` dans `creations.json`. À partir de là, `npm run build`, `npm run audit`,
   `npm run lines` et `npm run check` couvrent aussi ce véhicule. Puis `npm run preview` capture l'aperçu de la galerie
   (`docs/<slug>/preview.png` et `preview-dark.png`, à committer avec les pages).

Tant qu'un véhicule est « en préparation », ne committez pas `docs/<slug>/` : la galerie n'y mène pas encore.
