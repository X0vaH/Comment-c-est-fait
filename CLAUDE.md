# My car

Référence des sessions Claude Code. À mettre à jour dès que l'architecture ou une convention change.
Détails : [README.md](README.md) (présentation, commandes),
[architecture cible](docs/superpowers/specs/2026-12-08-my-car-architecture-design.md) (modèle de données, NIV, cache).

## Projet

Vision : une encyclopédie automobile personnalisée (NIV → identification → anatomie → spécifications sourcées),
multi-véhicules et, plus tard, multi-utilisateurs. Véhicule de référence : Subaru Impreza 2013 2.0i berline.

- **Présent :** site statique généré par Node (modules ES), SVG isométrique, HTML, CSS et
  JavaScript sans framework, publié sur GitHub Pages. 93 pièces, 11 systèmes, fiches, isolation d'une pièce ou d'un
  système, masquage, vue éclatée (décalages par système : `FIGURE.explode`), zoom, accélérateur animé, deux thèmes,
  galerie, tableaux des spécifications (`data/`), identification par NIV en ligne de commande (`services/`), serveur MCP local en lecture seule (`mcp/`, `npm run mcp`).
- **Prévu, rien n'existe encore :** composants internes (reportés), mise en ligne sur Vercel.
- **Comptes, en local seulement (`npm run dev`) :** page `compte.html` (`src/account.mjs`, `src/page/account.js`), `api/` (fonctions Vercel), Better Auth, Prisma 7 + Prisma Postgres (`prisma/`),
  base migrée et chargée. `services/vehicles.mjs` est le seul accès à `UserVehicle`, toujours filtré par utilisateur.

### Décisions

| Confirmées (2026-12-08) | À prendre |
|---|---|
| Anatomie isométrique seulement : pas de 3D | Source des fluides pour remplacer Mitchell 1 (manuel du propriétaire proposé) |
| Prisma ORM + Prisma Postgres, Better Auth, fonctions Vercel | Fournisseur de données commercial : non évalué |
| NHTSA vPIC pour le décodage, sans le numéro de série | Licence du code hors `kit/` |
| L'application ne dépend ni du MCP ni de Claude | |

## Architecture

| Chemin | Rôle |
|---|---|
| `build.mjs` | génère chaque véhicule « publié » et la galerie ; porte aussi le balisage de la page |
| `vehicles/vehicles.json` | liste des véhicules et statut |
| `vehicles/<slug>/model.mjs` | dimensions, moteur, capacités, rappels, EPA, textes de la figure |
| `vehicles/<slug>/geometry/` | un module par système, `export function build(ctx)` |
| `vehicles/<slug>/parts/` | fiches JSON par système |
| `src/ctx.mjs` | outils de dessin et chargement des fiches |
| `src/page/` | code exécuté dans le navigateur (concaténé dans la page par `build.mjs`) |
| `src/gallery.mjs` | galerie |
| `contracts/` | formats communs des données |
| `data/` | configurations, spécifications, sources, rappels |
| `api/`, `prisma/` | fonctions Vercel ; schéma, migrations, seed (relancer après un changement de `data/`) |
| `services/` | NIV, vPIC, cache (`.cache/`, ignoré), lecture de `data/`, tests |
| `mcp/` | serveur MCP (stdio, sans dépendance) et tests |
| `kit/` | moteur isométrique et audit, code tiers (MIT) : à modifier le moins possible |
| `scripts/` | vérifications, tests, captures, gabarit |
| `docs/` | **site généré et committé** (ne pas éditer les `.html` à la main), plus la documentation |

**Aujourd'hui :** `model.mjs` + `geometry/` + `parts/` → `build.mjs` → page HTML autonome. Aucun serveur, aucune API
appelée par la page.

**Cible :** frontend statique → fonctions Vercel (Better Auth, service véhicule, Prisma) → Prisma Postgres et vPIC.
Le navigateur ne parle jamais à la base. Les spécifications sont saisies dans le dépôt puis chargées dans la base.

## Sous-agents

| | [`anatomy`](.claude/agents/anatomy.md) | `vehicle-data` (`.claude/agents/vehicle-data.md`) |
|---|---|---|
| Rôle | dessin, fiches, interactions | NIV, spécifications, sources, backend, MCP |
| Écrit dans | `vehicles/*/geometry/`, `vehicles/*/parts/` (noms, rôles), `src/`, `kit/` | `data/`, `prisma/`, `api/`, `services/`, `mcp/` |
| Ne touche pas | données techniques | moteur graphique |

- L'agent principal possède `contracts/` (formats communs), `build.mjs`, `scripts/`, `package.json`,
  `model.mjs`, `README.md`, `CLAUDE.md`. Il peut déléguer l'un de ces fichiers pour une tâche précise, en le disant.
- Les sous-agents ne se parlent pas directement : ils passent par les formats communs et leur rapport à l'agent principal.
- Sonnet par défaut, Opus pour les décisions d'architecture complexes. Deux sous-agents au maximum, jamais sur les mêmes
  fichiers, et aucun sous-agent n'en lance d'autres. Ils ne committent pas.
- L'agent principal intègre et vérifie avant d'annoncer qu'une étape est faite.

Travail par phases : 1 audit ✅, 2 architecture ✅, 3 README ✅, 4 anatomie, 5 données, 6 intégration, 7 validation.
Faire valider chaque phase avant de passer à la suivante.

## Conventions

- Modules ES (`.mjs`), indentation de 2 espaces, guillemets doubles, point-virgule ; suivre le style du fichier voisin.
- Identifiants en anglais, commentaires et textes affichés en français québécois. README et documentation en français.
- Slug de véhicule : minuscules, chiffres, tirets. Identifiant de pièce : court, anglais, camelCase (`oilf`, `knuckleR`).
- Les scripts de vérification listent les problèmes et sortent avec un code non nul.
- Dans la page, insérer le texte avec `textContent` et valider les liens externes (`safeUrl` dans `src/page/sheet.js`).
- Messages de commit : `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`, en français.
- Commits et pushs avec le compte GitHub **X0vaH** seulement.
- Sécurité : aucune clé ni adresse de base dans le dépôt ou le frontend ; aucun vrai NIV dans le dépôt, les tests ou
  les journaux.

## Règles importantes

1. **Ne jamais inventer une spécification, un prix ou une géométrie « exacte ».** Une donnée absente est « indisponible ».
2. Chaque donnée technique a une source vérifiable et la variante exacte concernée ; ne jamais mélanger deux
   motorisations ou transmissions.
3. Ne pas dupliquer une configuration technique entre véhicules identiques.
4. Préserver les fonctionnalités existantes.
5. Pas de nouvelle dépendance sans justification.
6. Services gratuits d'abord ; éviter tout service qui facture automatiquement, et demander avant d'en ajouter un.

## Commandes

Node 22 ou plus récent ; Chrome pour les tests ; `npm install`. Pas de serveur de développement : construire puis
ouvrir `docs/index.html`.

| Quand | Commande |
|---|---|
| Décoder un NIV | `npm run vin -- <NIV>` |
| Si le backend change | `npm run test:db` (base locale `prisma dev`, `TEST_DATABASE_URL`) |
| Essayer le site avec l'API | `npm run dev` (http://localhost:3000, utilise `.env`) |
| Construire | `npm run build` (un seul véhicule : `node build.mjs --light --vehicle <slug>`) |
| Avant toute intégration | `npm run build`, puis `npm run check` et `npm test` |
| Si la géométrie change | `npm run audit` et `npm run lines` (le calcul de l'ordre prend environ une minute par thème) |
| Nouveau véhicule | `npm run new-vehicle -- <slug> "<Titre>"` |
| Image de la galerie | `npm run preview` |

`npm run check` lit la page construite : toujours construire avant.
