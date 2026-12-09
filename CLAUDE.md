# Comment c'est fait?

Référence des sessions Claude Code. Présentation, commandes et sources : [README.md](README.md).

## Projet

Encyclopédie illustrée personnelle de « comment les choses marchent » (véhicules, corps humain, tour d'ordinateur,
portable…), pour l'usage du propriétaire seulement. Une « création » par sujet. Site statique sur GitHub Pages, généré
par Node (modules ES), sans framework ni dépendance.

**Décisions :** isométrique pour le mécanique, planches par couches pour le vivant ; pas de vue 3D (essayée et
retirée) ; accueil en bureau d'ordinateur ([DESIGN.md](DESIGN.md)) ; ni comptes ni backend ; site gratuit, qui fonctionne sans IA ; le NIV n'est jamais conservé.
**À prendre :** remplacer Mitchell 1 (manuel du propriétaire proposé) ; licence du code hors `kit/`.

## Architecture

| Chemin | Rôle |
|---|---|
| `build.mjs` | génère les créations « publié » et l'accueil ; porte le balisage de la page |
| `creations/` | `creations.json`, puis un dossier par création ([mode d'emploi](creations/README.md)) |
| `src/ctx.mjs`, `src/plan.mjs` | dessin isométrique ; planches |
| `src/page/` | code du navigateur, concaténé dans la page |
| `src/gallery.mjs`, `src/page/desktop.js` | accueil : bureau, fenêtres, prompt d'un nouveau modèle |
| `src/nav.mjs` | navigation des anatomies et boutons fournisseurs |
| `src/niv-section.mjs`, `src/niv-data.mjs` | section NIV sous l'anatomie d'un véhicule |
| `data/`, `contracts/`, `services/`, `mcp/` | données sourcées, NIV, serveur MCP (`vin.mjs` et `match.mjs` vont dans la page) |
| `kit/` | moteur isométrique et audit, code tiers (MIT) : à modifier le moins possible |
| `docs/` | **site généré et committé** (ne pas éditer les `.html`) |

Seule la section NIV appelle des services (vPIC, rappels NHTSA, EPA), et seulement quand on identifie un NIV. L'accueil ne charge le site
personnel (`x0vah.github.io`) que si on ouvre sa fenêtre.

## Nouveau modèle : mettre le calendrier à jour

À chaque ajout d'un modèle, mettre sa date de création du jour (`"cree": "AAAA-MM-JJ"`) dans
`creations/creations.json`, puis `npm run build` : le calendrier de l'accueil se génère à partir de ce champ. Ne jamais
changer la date d'un modèle existant.

## Sous-agents

`anatomy` (dessin, fiches, page), `collect-data` (recherche web vérifiée avant chaque modèle ; `data/`, `services/`, `mcp/`) et `code-review`, dans `.claude/agents/`.
Deux au maximum, jamais sur les mêmes fichiers ; ils ne committent pas et n'en lancent pas d'autres.

## Conventions

- Modules ES, 2 espaces, guillemets doubles, point-virgule ; suivre le style du fichier voisin.
- Identifiants en anglais, commentaires et textes affichés en français québécois.
- Slug : minuscules, chiffres, tirets. Identifiant de pièce : anglais court en camelCase (`oilf`, `knuckleR`).
- Dans la page : `textContent` pour le texte, `safeUrl` (`src/page/sheet.js`) pour les liens externes.
- Pas de longs décimaux dans les pages : arrondir (le test « aucun NIV » les prendrait pour des NIV).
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
