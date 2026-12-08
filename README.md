# My car

**Anatomie interactive de mes véhicules — Interactive anatomy of my vehicles**

![Subaru Impreza 2013 en isométrique](docs/impreza-2013/preview.png)

**Démo : https://x0vah.github.io/My-car/**

## Français

*My car* présente mes véhicules dessinés pièce par pièce, en vue isométrique. Le premier véhicule est ma **Subaru Impreza 2013 2.0i berline** : son châssis roulant comprend le moteur boxer FB20, la boîte CVT Lineartronic et la transmission intégrale symétrique. Le dessin compte 93 pièces, nommées en français et en anglais.

- **Cliquer une pièce :** elle reste seule à l'écran avec sa fiche. La fiche explique son rôle dans la voiture et donne ses caractéristiques, puis les prix chez NAPA, PA Super et Canadian Tire.
- **Cliquer une catégorie dans la légende** (Freins, Suspension et direction, Échappement…) : toutes les pièces de ce système restent seules à l'écran.
- **Zoomer** avec la molette ou le pincement, **se déplacer** en glissant. Le bouton ⟲ revient à la vue de départ.
- **Thème clair ou sombre**, et un lien pour revenir à la galerie *Mes véhicules*.

### Sources et exactitude

- **Capacités des fluides** (huile, liquide de refroidissement, CVT, différentiels, climatisation, réservoir de 54,88 L) : Mitchell 1 ProDemand, *Fluid Capacities*, 2013 Subaru Impreza Base 2.0L.
- **Motorisation et consommation :** EPA, fueleconomy.gov (véhicule 32532).
- **Rappels :** base de données des rappels de Transport Canada (2018606, 2019104, 2019191) et NHTSA.
- **Prix :** relevés à la main le **2026-12-07**, sur la page du produit et seulement pour un produit compatible. Aucun prix n'est inventé. Si un prix n'a pas pu être lu, la fiche affiche « Prix non relevé » et un lien de recherche vers le magasin. Le site de NAPA bloque la lecture automatique, donc ses boutons mènent à la page d'accueil du magasin.
- **Vérification :** chaque système a été vérifié par un relecteur distinct (existence, position, proportion, nom). Le résultat est consigné dans [docs/verification.md](docs/verification.md).

### Commandes

Il faut Node 20 ou plus récent. Les tests utilisent Chrome.

| Commande | Rôle |
|---|---|
| `npm run build` | Construit la galerie et chaque véhicule publié dans `docs/` (thèmes clair et sombre). |
| `npm run audit` | Prouve la géométrie : aucune pièce ne traverse une autre, chaque tuyau aboutit sur une vraie fixation, et l'ordre de dessin est correct. |
| `npm run lines` | Vérifie que chaque trait se termine sur un contour. |
| `npm run check` | Vérifie les fiches : une fiche par pièce dessinée, rôle rédigé, prix datés, liens valides. |
| `npm test` | Teste la fiche de pièce, le zoom et la galerie dans un navigateur sans fenêtre. |
| `npm run preview` | Refait l'image d'aperçu de la galerie. |
| `npm run new-vehicle -- <slug> "<Titre>"` | Crée le gabarit d'un prochain véhicule (voir [vehicles/README.md](vehicles/README.md)). |

### Arborescence

```
vehicles/
  vehicles.json          liste des véhicules (publié / en préparation)
  impreza-2013/
    model.mjs            données réelles du véhicule, avec leurs sources
    geometry/*.mjs       un module de géométrie par système (moteur, freins…)
    parts/*.json         fiches de pièces par système (rôle, caractéristiques, prix)
src/
  ctx.mjs                outils de dessin partagés et chargement des fiches
  gallery.mjs            page « Mes véhicules »
  page/                  code de la page : fiche, zoom, légende, styles
kit/                     moteur isométrique et audit (licence MIT, voir kit/LICENSE)
scripts/                 vérifications, tests, captures, gabarit de véhicule
docs/                    site publié sur GitHub Pages
```

## English

*My car* shows my vehicles drawn part by part in isometric view. The first one is my **2013 Subaru Impreza 2.0i sedan**: a rolling chassis with the FB20 boxer engine, the Lineartronic CVT and symmetrical all-wheel drive. The drawing has 93 parts, named in French and English.

- Click a part to isolate it and open its sheet. The sheet explains the part's role and gives its specs, then dated prices at NAPA, PA Super and Canadian Tire.
- Click a category in the legend to isolate a whole system: brakes, suspension, exhaust, and so on.
- Zoom with the wheel or a pinch, and drag to pan.
- Fluid capacities come from Mitchell 1 ProDemand, powertrain data from the EPA, and recalls from Transport Canada and NHTSA.
- Prices were read by hand on 2026-12-07 from product pages, and none are made up.

Build with `npm run build`, then check with `npm run audit`, `npm run lines`, `npm run check` and `npm test`.

## Crédits

L'outil de dessin isométrique (`kit/`) vient du projet [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous licence MIT. Le dessin, les données et les fiches ont été réalisés par Alex avec l'aide de Claude.
