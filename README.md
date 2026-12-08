# My car

**L'anatomie interactive de ma voiture, pièce par pièce.**

![Subaru Impreza 2013 en isométrique](docs/impreza-2013/preview.png)

**Démo : https://x0vah.github.io/My-car/**

## Vision

*My car* vise à devenir une encyclopédie automobile personnalisée : on entre le NIV de son véhicule, on obtient son
identification, on explore son anatomie et on consulte les renseignements nécessaires pour le comprendre, l'entretenir
et le réparer. Les priorités sont la précision mécanique, la qualité du dessin et la fiabilité des données.

Aujourd'hui, le projet est un site statique qui présente un seul véhicule, ma **Subaru Impreza 2013 2.0i berline**.

| Fonctionnalité | État |
|---|---|
| Anatomie isométrique de l'Impreza 2013 | ✅ Disponible |
| Fiches de pièces et sources | ✅ Disponible |
| Galerie et gabarit pour un autre véhicule | ✅ Disponible |
| Masquer des pièces, vue éclatée | ✅ Disponible |
| Composants internes | 🔜 Prévu |
| Identification par NIV en ligne de commande | ✅ Disponible |
| Identification par NIV dans le site | 🔜 Prévu |
| Tableau des spécifications sourcées (Impreza) | ✅ Disponible |
| API des comptes et véhicules enregistrés (pas encore en ligne) | 🚧 En développement |
| Connexion et « mes véhicules » dans le site | 🔜 Prévu |
| Serveur MCP local pour les agents IA (lecture seule) | ✅ Disponible |

## Fonctionnalités actuelles

Le dessin montre le châssis roulant : moteur boxer FB20, boîte CVT Lineartronic et transmission intégrale symétrique,
soit **93 pièces** réparties en 11 systèmes et nommées en français et en anglais.

- **Cliquer une pièce :** elle reste seule à l'écran avec sa fiche (rôle, caractéristiques, magasins).
- **Cliquer une catégorie dans la légende :** toutes les pièces de ce système restent seules à l'écran.
- **Zoomer** à la molette ou au pincement, **se déplacer** en glissant. Le bouton ⟲ revient à la vue de départ.
- **Masquer** une pièce ou un système (icône d'œil dans la légende, ou bouton de la fiche), puis **Tout afficher**.
- **Vue éclatée :** les systèmes s'écartent. C'est une présentation pédagogique, pas un ordre de démontage.
- **Tableaux sous la légende :** spécifications avec source, date et confiance, puis rappels.
- **NIV (ligne de commande) :** `npm run vin -- <NIV>`. Le numéro de série n'est pas envoyé à l'API.
- **Accélérateur :** les pistons, les roues et l'affichage (régime, vitesse, rapport) réagissent.
- **Thème clair ou sombre** et galerie *Mes véhicules*.

## Fonctionnalités prévues

Rien de cette section n'est encore développé.

### Anatomie

L'anatomie reste en **dessin isométrique** ; il n'y aura pas de 3D ni de rotation libre de la caméra. Prévu :
composants internes (vilebrequin, soupapes, intérieur de la CVT et des différentiels), présentés comme des schémas.

### Identification par NIV dans le site

Saisie des 17 caractères, décodage avec l'API [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/), puis association à une
configuration exacte. Le numéro de série ne sera pas envoyé à l'API. vPIC ne donne ni le code moteur, ni la traction,
ni les fluides : ces renseignements viendront des configurations enregistrées. Un véhicule identifié mais pas encore
dessiné sera annoncé comme tel.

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

L'architecture cible ajoute un backend sur Vercel, une base Prisma Postgres et des comptes. Elle est décrite dans le
[document d'architecture](docs/superpowers/specs/2026-12-08-my-car-architecture-design.md).

## Technologies

| Utilisées | Prévues |
|---|---|
| Node.js (modules ES) | Mise en ligne de l'API sur Vercel |
| SVG, HTML, CSS et JavaScript sans framework | Pages de connexion |
| GitHub Pages | |
| Prisma ORM, Prisma Postgres, Better Auth | |
| API NHTSA vPIC, Chrome pour les tests | |

## Installation

Il faut Git et Node 22 ou plus récent.

```
git clone https://github.com/X0vaH/My-car.git
cd My-car
npm install
npm run build
```

Ouvrir ensuite `docs/index.html` dans un navigateur.

### Backend (comptes et véhicules)

Copier `.env.example` vers `.env` et remplir les trois variables (ne jamais committer `.env`), puis :

```
npx prisma migrate deploy
npx prisma db seed
```

Relancer le seed après chaque changement dans `data/`. Les tests de la base exigent une base locale :
`npx prisma dev --detach`, puis `npm run test:db` avec `TEST_DATABASE_URL` réglée sur son adresse.

## Commandes de développement et de tests

| Commande | Rôle |
|---|---|
| `npm run build` | Construit la galerie et chaque véhicule publié dans `docs/` (thèmes clair et sombre). |
| `npm run audit` | Vérifie la géométrie : collisions, fixations des tuyaux, ordre de dessin. |
| `npm run lines` | Vérifie que chaque trait se termine sur un contour. |
| `npm run check` | Vérifie les fiches : une par pièce dessinée, rôle rédigé, prix datés, liens valides. |
| `npm test` | Teste la fiche de pièce, le zoom, la galerie, le masquage et la vue éclatée dans Chrome sans fenêtre. |
| `npm run preview` | Refait l'image d'aperçu de la galerie. |
| `npm run new-vehicle -- <slug> "<Titre>"` | Crée le gabarit d'un véhicule ([mode d'emploi](vehicles/README.md)). |

## Crédits et licence

L'outil de dessin isométrique (`kit/`) vient du projet [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous
licence MIT ([kit/LICENSE](kit/LICENSE)). Le dessin, les données et les fiches ont été réalisés par Alex avec l'aide de
Claude.
