# Refonte de la page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Barre de navigation, panneau latéral avec recherche, fiches sans anglais, liens de magasin partout où c'est vendu, ampoules dessinées.

**Architecture:** Le balisage reste dans `build.mjs` et `src/gallery.mjs`, le comportement dans `src/page/` (concaténé dans la page). Les classes existantes (`.sb-legend`, `.sb-cat`, `.sb-eye`, `button[data-part]`) sont conservées pour que l'isolation et le masquage continuent de marcher.

**Tech Stack:** Node 22 (modules ES), HTML, CSS, JavaScript sans framework, SVG, tests dans Chrome sans tête (`scripts/drive.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-08-refonte-site-design.md`

## Global Constraints

- Aucune dépendance, aucune police ni ressource chargée d'un autre site ; `kit/` inchangé.
- Aucun prix, numéro de pièce, URL de produit ni code d'ampoule inventé. Prix absent : « Prix non relevé ».
- Textes en français québécois ; texte inséré avec `textContent` ; liens validés par `safeUrl`.
- Deux thèmes, mobile, clavier, `prefers-reduced-motion`.
- `GEOMETRY` : ajout à la fin seulement ; `_order.json` et les ids existants inchangés.
- Commits en français, compte X0vaH ; aucun push sans accord.

## Review Focus

- Recherche avec accents ou majuscules (« etrier », « ÉTRIER », « caliper ») : même pièce trouvée. (tâche 4)
- Entrée sur une recherche vide ou sans résultat : rien ne s'ouvre, « Aucune pièce » affiché. (tâche 4)
- Chercher une pièce masquée : sa fiche l'affiche, le masquage revient à la fermeture. (tâche 4)
- « / » ou flèches tapés dans le champ : ne font pas bouger l'accélérateur. (tâche 4)
- Fenêtre élargie pendant que le tiroir est ouvert : le panneau redevient normal, rien ne reste bloqué. (tâche 3)

---

### Task 1: Magasins et fiches sans anglais

**Files:**
- Modify: `vehicles/impreza-2013/model.mjs`, `vehicles/impreza-2013/parts/*.json`, `parts/README.md`, `scripts/check-parts.mjs`, `build.mjs` (DATA), `src/page/sheet.js`, `src/page/page.css`, `scripts/test-sheet.mjs`

**Interfaces:**
- Produces: `export const UNSOLD = ["floor", "sill", "rail", "tower", "apron", "firewall", "trunk"]` dans `model.mjs`. La page ne reçoit plus `role_en`.

- [ ] **Step 1:** dans `check-parts.mjs`, signaler `<id>: aucun magasin (absent de UNSOLD)` quand `shops === null` et `!UNSOLD.includes(id)`.
- [ ] **Step 2:** `npm run check` → échoue avec 55 problèmes.
- [ ] **Step 3:** ajouter `shops` aux 55 fiches (script jetable dans le dossier temporaire), format actuel, `price: null`, `date: "2026-12-08"`, `product` = « <nom courant> Subaru Impreza 2013 ».
- [ ] **Step 4:** ouvrir chaque lien Canadian Tire et PA Super nouveau dans le navigateur ; sans résultat pertinent, raccourcir la requête ; noter les cas restants dans `docs/verification.md`.
- [ ] **Step 5:** dans `test-sheet.mjs`, assertions : fiche `pad` → 3 `.sb-shop`, lien NAPA « Ouvrir NAPA », les autres « Chercher chez … » ; aucune `.sb-sheet-role-en` (pièce et catégorie) ; `.sb-sheet-en` toujours présent ; fiche `floor` → « Pièce de structure, non vendue en magasin ».
- [ ] **Step 6:** retirer `role_en` de `DATA` et de `sheet.js` ; libellés ci-dessus.
- [ ] **Step 7:** `npm run build`, `npm run check`, `node scripts/test-sheet.mjs` → passent. Commit `feat: liens de magasin sur toutes les pièces vendues, fiches sans anglais`.

### Task 2: Barre de navigation

**Files:**
- Create: `src/nav.mjs`, `src/page/nav.css`
- Modify: `build.mjs`, `src/gallery.mjs`, `src/specs-table.mjs` (ancre), `src/page/page.css`, `src/page/gallery.css`, `scripts/test-gallery.mjs`

**Interfaces:**
- Produces: `navHtml({ theme, vehicle }) => string` (`vehicle` : booléen). `<nav class="nv" aria-label="Principale">` : « My car », « Mes véhicules », et sur une page de véhicule « Anatomie » (`#anatomie`) et « Spécifications » (`#specifications`) ; `a.nv-theme` « Thème sombre » / « Thème clair ». Liens relatifs seulement.

- [ ] **Step 1:** dans `test-gallery.mjs`, remplacer la lecture de `.sb-theme a` par `.nv a` ; assertions : retour vers la galerie du même thème, `a.nv-theme` vers l'autre thème, les ancres existent, `scrollWidth <= clientWidth` à 390 px.
- [ ] **Step 2:** le test échoue. Écrire `navHtml`, l'insérer dans les deux gabarits, retirer `.sb-theme` et `.mv-theme`.
- [ ] **Step 3:** `npm run build` et le test passent. Commit `feat: barre de navigation`.

### Task 3: Panneau latéral

**Files:**
- Create: `src/page/panel.js`
- Modify: `build.mjs` (balisage, largeur de page 1440, concaténation), `src/page/page.css`, `scripts/test-sheet.mjs`, `scripts/test-visibility.mjs`

**Interfaces:**
- Produces: `<aside class="sb-legend">` à gauche de `.sb-view` ; par système, `button.sb-fold[data-fold="<sys>"][aria-expanded="false"]` (avec le nombre de pièces) qui montre ou cache l'`ol` ; `button.sb-drawer[aria-expanded]` « Pièces » sous 900 px ; `closeDrawer()` appelé par `openSheet` et `openCategory`.

- [ ] **Step 1:** assertions : au chargement les 12 listes sont cachées ; `sb-fold` en ouvre une ; à 390 px le panneau est fermé, « Pièces » l'ouvre, choisir une pièce le ferme, Échap le ferme ; après élargissement le panneau est visible et la page défile. Adapter les tests existants pour déplier avant de cliquer.
- [ ] **Step 2:** échec, puis implémenter. Le nom du système (`.sb-cat`) isole toujours la catégorie ; les yeux restent.
- [ ] **Step 3:** `npm run build && npm test` → passent. Commit `feat: panneau latéral des pièces`.

### Task 4: Recherche

**Files:**
- Create: `src/page/search.js`, `scripts/test-search.mjs`
- Modify: `build.mjs`, `src/page/page.css`, `src/page/live.js` (touches ignorées dans un champ), `package.json`

**Interfaces:**
- Consumes: `openSheet(id, from)`, `.sb-legend`, `closeDrawer()`.
- Produces: `input.sb-search[type="search"]` en haut du panneau ; `norm(s)` = minuscules sans diacritiques (`normalize("NFD")`) ; `li[hidden]` pour les pièces écartées ; `p.sb-search-none` « Aucune pièce ».

- [ ] **Step 1:** `test-search.mjs` (modèle : `test-visibility.mjs`) : « etrier », « ÉTRIER » et « caliper » laissent `caliper` visible ; ↓ puis Entrée ouvre sa fiche (`data-iso="caliper"`) ; « zzzz » + Entrée n'ouvre rien et affiche « Aucune pièce » ; Échap vide le champ et replie les listes ; « / » donne le focus au champ ; les flèches dans le champ ne changent pas l'accélérateur ; pièce masquée trouvée → affichée dans la fiche, masquée à la fermeture.
- [ ] **Step 2:** échec, puis implémenter ; ajouter le test à `npm test`.
- [ ] **Step 3:** `npm run build && npm test` → passent. Commit `feat: recherche de pièce`.

### Task 5: Ampoules

**Files (géométrie et noms confiés au sous-agent `anatomy`):**
- Create: `vehicles/impreza-2013/geometry/eclairage.mjs`, `parts/light.json`
- Modify: `parts/_systems.json` (clé `light`, après `elec`), `model.mjs` (`GEOMETRY` + `"eclairage"`, `FIGURE.explode`), `docs/verification.md`

**Interfaces:**
- Produces: ids `headlamp`, `taillamp`, `bLow`, `bHigh`, `bTurnF`, `bPark`, `bTail`, `bTurnR`, `bReverse`, `bBrake3`, `bPlate`, `bDome`, `bTrunk`, tous avec liens de magasin.

- [ ] **Step 1:** chercher le manuel du propriétaire Impreza 2013 (marché canadien de préférence). Demander avant tout téléchargement. Noter ce qui est lu : liste, nombre, codes, URL, page, date. Si le manuel contredit la liste d'ids, la corriger.
- [ ] **Step 2:** sous-agent `anatomy` : boîtiers ouverts et ampoules, chacune posée sur un support dessiné ; fiches avec « Code : indisponible, voir le manuel du propriétaire » sauf code lu (avec source), et la mention « Représentation schématique ».
- [ ] **Step 3:** `npm run build`, `check`, `audit` (0 problème), `lines` (0 bout flottant) ; capture isolée du système. Commit `feat: phares, feux et ampoules`.

### Task 6: Passe de design

**Files:** `src/page/nav.css`, `page.css`, `gallery.css`, `build.mjs` et `src/gallery.mjs` (balisage seulement)

- [ ] **Step 1:** invoquer `frontend-design:frontend-design` ; appliquer à la barre, au panneau, à la fiche, aux contrôles et à la galerie, polices du système, couleurs de la figure inchangées.
- [ ] **Step 2:** captures claire, sombre et 390 px ; corriger débordements, contraste et focus.
- [ ] **Step 3:** `npm run build && npm test` → passent. `npm run preview`. Commit `feat: design de la page`.

### Task 7: Documentation et vérification finale

**Files:** `CLAUDE.md`, `README.md`, `docs/inventaire-impreza.md`

- [ ] **Step 1:** mettre à jour le nombre de pièces (lu dans la sortie de `check`) et de systèmes, la navigation, la recherche, `UNSOLD`. Si l'édition de `CLAUDE.md` est refusée, le signaler sans la contourner.
- [ ] **Step 2:** `npm run build`, `check`, `test`, `audit`, `lines` → tous passent.
- [ ] **Step 3:** commit `docs: refonte de la page`, puis faire valider le rendu. Pousser seulement après un oui.
