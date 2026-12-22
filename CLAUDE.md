# Comment c'est fait?

Référence des sessions Claude Code. Présentation : [README.md](README.md) ; commandes : `package.json`.

## Projet

Encyclopédie illustrée personnelle de « comment les choses marchent », **sur n'importe quel sujet** (ordinateur, appareil,
arme, bâtiment, corps humain, véhicule…), pour l'usage du propriétaire seulement. Une « création » par sujet. Site statique
sur GitHub Pages, généré par Node (modules ES), sans framework ni dépendance.

**Décisions :** dessin isométrique par `anatomy` pour tout sujet, planches par couches pour le vivant ; pas de vue 3D
(essayée et retirée) ; accueil en bureau d'ordinateur ([DESIGN.md](DESIGN.md)) ; ni comptes ni backend ; site gratuit, qui
fonctionne sans IA.
**À prendre :** licence du code hors `kit/`.

## Architecture

| Chemin | Rôle |
|---|---|
| `build.mjs` | valide, puis génère les créations « publié » et l'accueil ; porte le balisage de la page |
| `scripts/validate-creations.mjs` | valide `creations.json` et chaque `model.mjs` (exports, fichiers, formats), avec le nom du fichier fautif |
| `creations/` | `creations.json`, puis un dossier par création ([mode d'emploi](creations/README.md)) |
| `src/ctx.mjs`, `src/draw-iso.mjs`, `src/plan.mjs` | contexte de dessin ; figure isométrique ; planches |
| `src/page-assets.mjs`, `src/legend.mjs` | liste ordonnée des fichiers de `src/page/` (`PAGE_SCRIPTS`) ; panneau des pièces |
| `src/page/` | code du navigateur, concaténé dans la page |
| `src/gallery.mjs`, `src/page/desk/` | accueil : bureau, fenêtres, barre des tâches, notes |
| `src/apps/` | une appli du bureau par dossier ([mode d'emploi](src/apps/README.md)) ; `_commun/` : thème, pause, question |
| `src/app-pages.mjs`, `src/share.mjs` | pages des applis (`docs/<id>/`) ; aperçu des liens partagés |
| `src/nav.mjs` | navigation des pages de création |
| `data/` | données sourcées ; `data/research/<slug>.md` : la recherche de chaque modèle |
| `src/niv-*.mjs`, `contracts/`, `services/`, `mcp/` | véhicules seulement : NIV et serveur MCP (`vin.mjs` et `match.mjs` vont dans la page) |
| `kit/` | moteur isométrique et audit, code tiers (MIT) : à modifier le moins possible |
| `docs/` | **site généré et committé** (ne pas éditer les `.html`) |
| `.github/workflows/verify.yml`, `.githooks/`, `biome.json` | CI, hook pre-commit (`npm run hooks` pour l'activer), règles de lint |

L'accueil ne charge le site personnel (`x0vah.github.io`) que si on ouvre sa fenêtre.

## Nouveau modèle

Procédure à suivre quand le propriétaire demande un nouveau modèle (le prompt de l'accueil ne contient que sa demande).
Les sous-agents passent **un après l'autre** ; leurs consignes sont dans leur fichier, ne pas les répéter.

1. Avec la skill `prompt-master`, préciser la demande du propriétaire (pièces, fonctionnement, ce qu'il veut voir), sans
   répéter les consignes des agents. La lui montrer et attendre son accord.
2. `collect-data`, avec la demande précisée.
3. `anatomy`, à partir de `data/research/<slug>.md` ([mode d'emploi](creations/README.md)).
4. `code-review`, qui corrige et fait toutes les vérifications.
5. Mettre la date du jour (`"cree": "AAAA-MM-JJ"`) dans `creations/creations.json`, puis `npm run build` : le calendrier
   de l'accueil vient de ce champ. Ne jamais changer la date d'un modèle existant.
6. Montrer le résultat au propriétaire. Ne committer qu'avec son accord.

Une demande que le site ne sait pas encore faire se dit **avant** de commencer.

## Sous-agents

`anatomy` (dessin, fiches, page), `collect-data` (recherche web vérifiée avant chaque modèle ; `data/`, `services/`, `mcp/`) et `code-review`, dans `.claude/agents/`.
Jamais sur les mêmes fichiers ; ils ne committent pas et n'en lancent pas d'autres.

## Conventions

- Modules ES, 2 espaces, guillemets doubles, point-virgule ; suivre le style du fichier voisin.
- Identifiants en anglais, commentaires et textes affichés en français québécois.
- Slug : minuscules, chiffres, tirets. Identifiant de pièce : anglais court en camelCase (`oilf`, `knuckleR`).
- Dans la page : `textContent` pour le texte, `safeUrl` (`src/page/sheet.js`) pour les liens externes.
- Pas de longs décimaux dans les pages : arrondir (le test « aucun NIV » les prendrait pour des NIV).
- Commits en français (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`), compte GitHub **X0vaH** seulement.
- Aucune clé dans le dépôt ; aucun numéro de série réel dans un fichier, le cache, les journaux ou git.

## Règles

1. **Ne jamais inventer une spécification, un prix ou une géométrie « exacte ».** Une donnée absente est « indisponible ».
2. Chaque donnée technique a sa source et sa variante exacte ; ne pas mélanger deux modèles ou deux versions.
3. Préserver les fonctionnalités existantes.
4. Pas de nouvelle dépendance ni de service qui facture sans le demander.

## Véhicules seulement

Ces points ne s'appliquent qu'à une création de type véhicule.

- La page a une section NIV sous l'anatomie, seule à appeler des services (vPIC, rappels NHTSA, EPA), et seulement quand
  on identifie un NIV. **Le NIV n'est jamais conservé** ; aucun vrai NIV dans un fichier, le cache, les journaux ou git.
- Ne pas mélanger deux motorisations ou transmissions.
- Les fiches affichent les magasins ; prix Canadian Tire seulement pour un produit que le site confirme pour la voiture.
- À prendre : remplacer Mitchell 1 (manuel du propriétaire proposé).

## Vérifier

Node 22 ou plus récent, Chrome pour les tests. Avant toute intégration : `npm run verify` (validation, lint, build, check, tests).
Si la géométrie change : `npm run verify:geometry` (ajoute `audit` et `lines`). `npm run verify:fast` (validation, lint, fiches)
est ce que lance le hook pre-commit. La CI (GitHub Actions) refait tout et échoue si `docs/` n'est pas à jour : après un
changement de source, relancer `npm run build` et committer `docs/`.

Les fichiers de `src/page/` partagent une seule portée dans la page ; l'ordre est dans `PAGE_SCRIPTS` (`src/page-assets.mjs`).
Le lint ignore donc les variables « inutilisées » de ces fichiers.
