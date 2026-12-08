# My car

Référence des sessions Claude Code. Présentation, commandes et sources : [README.md](README.md).

## Projet

Encyclopédie automobile personnelle (NIV → identification → anatomie → spécifications sourcées), pour l'usage du
propriétaire seulement. Véhicule de référence : Subaru Impreza 2013 2.0i berline. Site statique publié sur GitHub Pages,
généré par Node (modules ES), sans framework ni dépendance.

**Décisions :** anatomie isométrique (pas de 3D) ; ni comptes ni backend ; site gratuit, qui fonctionne sans IA ; le NIV
n'est jamais conservé. **À prendre :** remplacer Mitchell 1 (manuel du propriétaire proposé) ; licence du code hors `kit/`.

## Architecture

| Chemin | Rôle |
|---|---|
| `build.mjs` | génère les véhicules « publié » et la galerie ; porte le balisage de la page |
| `vehicles/` | `vehicles.json`, puis par véhicule `model.mjs`, `geometry/`, `parts/` ([mode d'emploi](vehicles/README.md)) |
| `src/ctx.mjs` | outils de dessin et chargement des fiches |
| `src/page/` | code du navigateur, concaténé dans la page |
| `src/gallery.mjs`, `src/nav.mjs`, `src/niv-data.mjs` | galerie ; navigation et boutons fournisseurs ; données affichées après un NIV |
| `data/`, `contracts/` | configurations, spécifications, rappels, sources, et leurs formats |
| `services/` | NIV, vPIC, cache (`.cache/`, ignoré), file d'attente (`vin.mjs` et `match.mjs` vont aussi dans la page) |
| `mcp/` | serveur MCP local en lecture seule |
| `kit/` | moteur isométrique et audit, code tiers (MIT) : à modifier le moins possible |
| `docs/` | **site généré et committé** (ne pas éditer les `.html`), plus l'inventaire et les vérifications |

Seule la galerie appelle des services (vPIC, rappels NHTSA, EPA), et seulement quand on identifie un NIV.

## Sous-agents

`anatomy` (dessin, fiches, page) et `vehicle-data` (`data/`, `services/`, `mcp/`), définis dans `.claude/agents/`.
Deux au maximum, jamais sur les mêmes fichiers ; ils ne committent pas et n'en lancent pas d'autres. L'agent principal
intègre et vérifie.

## Conventions

- Modules ES, 2 espaces, guillemets doubles, point-virgule ; suivre le style du fichier voisin.
- Identifiants en anglais, commentaires et textes affichés en français québécois.
- Slug : minuscules, chiffres, tirets. Identifiant de pièce : anglais court en camelCase (`oilf`, `knuckleR`).
- Dans la page : `textContent` pour le texte, `safeUrl` (`src/page/sheet.js`) pour les liens externes.
- Commits en français (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`), compte GitHub **X0vaH** seulement.
- Aucune clé dans le dépôt ; aucun vrai NIV ni numéro de série dans un fichier, le cache, les journaux ou git.

## Règles

1. **Ne jamais inventer une spécification, un prix ou une géométrie « exacte ».** Une donnée absente est « indisponible ».
2. Chaque donnée technique a sa source et sa variante exacte ; ne pas mélanger deux motorisations ou transmissions.
3. Prix Canadian Tire : seulement pour un produit que le site confirme pour la voiture.
4. Préserver les fonctionnalités existantes.
5. Pas de nouvelle dépendance ni de service qui facture sans le demander.

## Vérifier

Node 22 ou plus récent, Chrome pour les tests. Avant toute intégration : `npm run build`, `npm run check`, `npm test`.
Si la géométrie change : aussi `npm run audit` et `npm run lines`.
