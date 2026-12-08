# My car

**L'anatomie interactive de ma voiture, pièce par pièce.**

![Subaru Impreza 2013 en isométrique](docs/impreza-2013/preview.png)

**Démo : https://x0vah.github.io/My-car/**

## Vision

*My car* vise à devenir une encyclopédie automobile personnalisée : on entre le NIV de son véhicule, on obtient son
identification, on explore son anatomie et on consulte les renseignements nécessaires pour le comprendre, l'entretenir
et le réparer. Les priorités sont la précision mécanique, la qualité du dessin et la fiabilité des données.

C'est un projet personnel : un site statique, gratuit, sans compte ni serveur, qui fonctionne sans IA. Il présente
aujourd'hui un seul véhicule construit, ma **Subaru Impreza 2013 2.0i berline**.

| Fonctionnalité | État |
|---|---|
| Anatomie isométrique de l'Impreza 2013 | ✅ Disponible |
| Fiches de pièces et sources | ✅ Disponible |
| Galerie et gabarit pour un autre véhicule | ✅ Disponible |
| Masquer des pièces | ✅ Disponible |
| Composants internes | 🔜 Prévu |
| Identification par NIV (galerie et ligne de commande) | ✅ Disponible |
| Spécifications sourcées (Impreza, serveur MCP) | ✅ Disponible |
| Ajout d'un véhicule par NIV à la file « en préparation » | ✅ Disponible |
| Serveur MCP local pour les agents IA (lecture seule) | ✅ Disponible |

## Fonctionnalités actuelles

Le dessin montre le châssis roulant : moteur boxer FB20, boîte CVT Lineartronic et transmission intégrale symétrique,
soit **119 pièces** réparties en 11 systèmes et nommées en français et en anglais.

- **Cliquer une pièce :** elle reste seule à l'écran avec sa fiche (rôle, caractéristiques, magasins).
- **Cliquer une catégorie dans la légende :** toutes les pièces de ce système restent seules à l'écran.
- **Zoomer** à la molette ou au pincement, **se déplacer** en glissant. Le bouton ⟲ revient à la vue de départ.
- **Masquer** une pièce ou un système (icône d'œil dans la légende, ou bouton de la fiche), puis **Tout afficher**.
- **NIV (galerie) :** identité du véhicule (NHTSA vPIC), rappels, consommation (EPA) et, pour un véhicule enregistré, huiles et capacités.
  Rappels en français (Transport Canada) pour un véhicule enregistré, sinon de la NHTSA en anglais.
  Le NIV n'est ni conservé ni affiché, et son numéro de série ne quitte pas l'appareil.
- **Boutons au bas de la page :** Canadian Tire, PA Super, NAPA et ProDemand.
- **NIV (ligne de commande) :** `npm run vin` décode, `npm run add` ajoute à la file. Le NIV est demandé au clavier.
- **Export PDF :** après un NIV, le bouton **Exporter en PDF** ouvre l'impression du navigateur (« Enregistrer au format PDF »).
- **Thème clair ou sombre** et galerie *Mes véhicules*.

## Ajouter un véhicule

```powershell
npm run add
```

La commande demande le NIV, identifie le véhicule avec NHTSA vPIC (sans le numéro de série), puis :

- **déjà construit :** elle donne sa page ;
- **sinon :** elle l'ajoute « en préparation » (`vehicles/vehicles.json` et `data/configurations/`) et met la galerie à
  jour, puis ouvre Claude Code (s'il est installé, avec votre abonnement) pour le dessiner. Vous le validez avant sa
  publication ([marche à suivre](vehicles/README.md#construire-un-véhicule-de-la-file)).

Ce que vPIC ne dit pas (souvent le code moteur, le rouage et le marché) reste inconnu et est signalé. Si vous le savez :
`npm run add -- --transmission manual --drive AWD` (aussi `--body`, `--engine`, `--market`).

**Le NIV n'est jamais conservé.** Ne le mettez pas dans la commande : l'historique du terminal et les journaux de npm
garderaient la ligne. Le motif sans numéro de série reste dans le cache local `.cache/`, non committé. Une fois
poussée, la file (année, marque, modèle, motorisation) est visible sur le site public.

## Fonctionnalités prévues

Rien de cette section n'est encore développé.

### Anatomie

L'anatomie reste en **dessin isométrique** ; il n'y aura pas de 3D ni de rotation libre de la caméra. Prévu :
composants internes (vilebrequin, soupapes, intérieur de la CVT et des différentiels), présentés comme des schémas.

### Spécifications techniques

Huile, filtre, fluides et capacités, réservoir et intervalles d'entretien. Chaque valeur portera son unité, sa source,
son URL, sa date de vérification, son niveau de confiance et la variante concernée. **Une valeur introuvable sera
affichée comme indisponible, jamais devinée.**

## Serveur MCP

Pour qu'un agent IA consulte les données (le site n'en a pas besoin). Avec Claude Code, depuis le dossier du projet :

```
claude mcp add my-car -- node mcp/server.mjs
```

Outils : `decode_vin`, `get_vehicle_specs`, `get_engine_specs`, `get_fluid_capacities`, `get_maintenance_schedule`,
`get_vehicle_components`. Un NIV donné à un agent passe par la conversation ; le motif sans numéro de série suffit.

## Sources et exactitude

- **Capacités des fluides** (huile, liquide de refroidissement, CVT, différentiels, climatisation, réservoir de 54,88 L) :
  Mitchell 1 ProDemand, *Fluid Capacities*, 2013 Subaru Impreza Base 2.0L.
- **Motorisation et consommation :** EPA, fueleconomy.gov (véhicule 32532).
- **Rappels :** base de données des rappels de Transport Canada (2018606, 2019104, 2019191) et NHTSA.
- **Prix :** relevés à la main le 2026-12-07 chez NAPA, PA Super et Canadian Tire. La plupart des prix n'ont pas pu être
  lus : la fiche affiche alors « Prix non relevé » et un lien vers le magasin.
- **Vérification :** les constats et les points encore à confirmer sont dans [docs/verification.md](docs/verification.md).

Le dessin est une représentation schématique, pas un modèle du constructeur. Pour réparer ou entretenir un véhicule,
vérifiez dans son manuel.

## Architecture

Actuellement, un script Node génère des pages HTML autonomes à partir de la géométrie et des fiches.

```
vehicles/
  vehicles.json          liste des véhicules (publié / en préparation)
  impreza-2013/
    model.mjs            données du véhicule, avec leurs sources
    geometry/*.mjs       un module de géométrie par système
    parts/*.json         fiches de pièces par système
src/
  ctx.mjs                outils de dessin partagés et chargement des fiches
  gallery.mjs            page « Mes véhicules »
  page/                  code de la page : fiche, zoom, légende, styles
kit/                     moteur isométrique et audit
scripts/                 vérifications, tests, captures, gabarit de véhicule
docs/                    site publié sur GitHub Pages et documentation
build.mjs                génération du site
```

Les configurations, spécifications, sources et rappels sont dans `data/`. Il n'y a ni backend ni base de données. Voir
le [document d'architecture](docs/superpowers/specs/2026-12-08-my-car-architecture-design.md).

## Technologies

Node.js (modules ES), SVG, HTML, CSS et JavaScript sans framework, GitHub Pages, API NHTSA vPIC, Chrome pour les tests.
Aucune dépendance npm.

## Installation

Il faut Git et Node 22 ou plus récent.

```
git clone https://github.com/X0vaH/My-car.git
cd My-car
npm run build
```

Ouvrir ensuite `docs/index.html` dans un navigateur.

## Commandes de développement et de tests

| Commande | Rôle |
|---|---|
| `npm run build` | Construit la galerie et chaque véhicule publié dans `docs/` (thèmes clair et sombre). |
| `npm run audit` | Vérifie la géométrie : collisions, fixations des tuyaux, ordre de dessin. |
| `npm run lines` | Vérifie que chaque trait se termine sur un contour. |
| `npm run check` | Vérifie les fiches : une par pièce dessinée, rôle rédigé, prix datés, liens valides. |
| `npm test` | Teste la fiche de pièce, le zoom, la galerie, le masquage dans Chrome sans fenêtre. |
| `npm run vin` | Décode un NIV et affiche les spécifications connues. |
| `npm run add` | Ajoute un véhicule par son NIV à la file « en préparation ». |
| `npm run preview` | Refait l'image d'aperçu de la galerie. |
| `npm run new-vehicle -- <slug> "<Titre>"` | Crée le gabarit d'un véhicule ([mode d'emploi](vehicles/README.md)). |

## Crédits et licence

L'outil de dessin isométrique (`kit/`) vient du projet [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous
licence MIT ([kit/LICENSE](kit/LICENSE)). Le dessin, les données et les fiches ont été réalisés par Alex avec l'aide de
Claude.
