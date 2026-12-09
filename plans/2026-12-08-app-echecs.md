# App « Échecs » — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** jouer aux échecs contre l'ordinateur dans une fenêtre du bureau, avec cadences et niveaux au choix.

**Architecture:** une page autonome `docs/echecs/` affichée dans une fenêtre du bureau, chargée seulement à l'ouverture. Les
règles viennent de chess.js, l'adversaire de Stockfish (WebAssembly, un seul fil) dans un Web Worker. Tout se passe dans le
navigateur : aucun serveur, aucune clé, aucun coût.

**Tech Stack:** modules ES sans framework ; chess.js (BSD-2-Clause) ; stockfish.js « lite single-threaded » (GPL-3.0, environ 1,7 Mo).

**Spec:** la section « Conception » ci-dessous.

## Conception

Demande : jouer aux échecs contre Claude ; cadences comme 10 min ; Elo 500, 1000, 1500, 2000, 9999.

| Approche | Pour | Contre |
|---|---|---|
| **A. Stockfish dans le navigateur (retenue)** | gratuit, rapide, hors IA, marche sur GitHub Pages | ce n'est pas Claude qui joue |
| B. Claude par l'API avec la clé du joueur | c'est vraiment Claude | facturé à chaque coup, clé dans le navigateur, force non réglable en Elo, contredit « le site fonctionne sans IA » |
| C. Moteur écrit à la main | aucune dépendance | faible, long à écrire, Elo élevés hors d'atteinte |

**Niveaux.** Stockfish ne descend pas sous 1320 (`UCI_Elo` : 1320 à 3190).
1500 et 2000 utilisent ce réglage. 500 et 1000 sont imités (recherche très courte et coups au hasard). « 9999 » veut dire
pleine force du moteur allégé. L'interface dit « Elo visé, approximatif ».

**Cadences.** 1 min, 3 min + 2 s, 5 min, 10 min, 30 min, sans horloge.

**Hors portée :** jouer en ligne contre des humains, analyse de partie, classement du joueur, livre d'ouvertures, glisser-déposer.

## Global Constraints

- Textes en français québécois, identifiants en anglais, 2 espaces, guillemets doubles, point-virgule.
- `textContent` pour le texte affiché ; aucun appel réseau hors des fichiers du site.
- Bibliothèques copiées dans `vendor/echecs/` sans modification, avec leur licence et l'adresse du code source. Aucune dépendance npm.
- **Avant la tâche 1 :** accord du propriétaire pour télécharger et ajouter chess.js et stockfish.js (règle 4 de `CLAUDE.md`).
- `docs/` est généré : ne rien y écrire à la main.
- Pièces dessinées avec les caractères Unicode (♔ à ♟) : aucune image tierce.
- Commits en français, compte X0vaH ; pas de `push` sans accord.

## Review Focus

1. Nouvelle partie pendant que le moteur réfléchit : l'ancien coup est ignoré (tâche 3).
2. Temps écoulé alors que l'adversaire n'a pas de quoi mater : nulle (tâche 4).
3. Promotion : le joueur choisit dame, tour, fou ou cavalier (tâche 4).
4. Page rechargée en pleine partie : position, horloges et niveau reviennent (tâche 4).
5. Moteur impossible à charger (page ouverte en fichier) : message clair, pas d'échiquier figé (tâche 3).

---

### Task 1: Bibliothèques et page vide

**Files:** Create `vendor/echecs/` (`chess.js`, fichiers `stockfish*lite-single*.{js,wasm}`, `LICENSE-chess.txt`,
`LICENSE-stockfish.txt`, `SOURCE.md`), `src/chess-page.mjs`, `src/echecs/main.js`, `src/echecs/chess.css`,
`scripts/test-echecs.mjs`. Modify `build.mjs`, `package.json` (`test`).

**Interfaces:** Produces `buildChess({ root, theme }): string` (écrit `docs/echecs/index.html` ou `dark.html`, copie
`vendor/echecs/` et `src/echecs/` à côté, retourne le chemin écrit).

- [ ] `npm pack chess.js` et `npm pack stockfish` dans un dossier temporaire ; noter dans `SOURCE.md` les versions, les noms exacts des fichiers copiés, leur taille et leur code source.
- [ ] Test qui échoue : `scripts/test-echecs.mjs` sert `docs/` par `node:http` (types `text/javascript`, `application/wasm`), pilote la page avec `scripts/drive.mjs` et vérifie `document.querySelector("h1").textContent === "Échecs"` et `console: clean`.
- [ ] `node scripts/test-echecs.mjs` : échec (page absente).
- [ ] Écrire `buildChess` et l'appeler dans `build.mjs` après `buildGallery`.
- [ ] `npm run build` puis le test : réussite. Commit `feat: page des échecs et bibliothèques`.

### Task 2: Niveaux et horloge (logique pure)

**Files:** Create `src/echecs/levels.js`, `src/echecs/clock.js`, `scripts/echecs.test.mjs`. Modify `package.json` (ajouter au `node --test`).

**Interfaces:** Produces
- `LEVELS: { elo, options: Record<string, string|number|boolean>, go: string, randomRate: number }[]`
- `pickMove(level, best: string, legal: string[], rng: () => number): string`
- `CONTROLS: { id, label, minutes: number|null, increment: number }[]`
- `createClock(control, now: () => number, saved?)` → `{ start(color), press(), pause(), remaining(color): number|null, flagged(): "w"|"b"|null, toJSON() }` (millisecondes, calculées par horodatage)

Valeurs de départ de `LEVELS`, à ajuster après essai par le propriétaire :

| elo | options | go | randomRate |
|---|---|---|---|
| 500 | `Skill Level` 0 | `depth 1` | 0.5 |
| 1000 | `Skill Level` 0 | `depth 3` | 0.2 |
| 1500 | `UCI_LimitStrength` true, `UCI_Elo` 1500 | `movetime 500` | 0 |
| 2000 | `UCI_LimitStrength` true, `UCI_Elo` 2000 | `movetime 800` | 0 |
| 9999 | `UCI_LimitStrength` false, `Skill Level` 20 | `movetime 1500` | 0 |

- [ ] Tests qui échouent :
  - `LEVELS.map((l) => l.elo)` égale `[500, 1000, 1500, 2000, 9999]` ;
  - `pickMove(LEVELS[0], "e2e4", ["a2a3", "e2e4"], () => 0)` retourne `"a2a3"` ;
  - `pickMove(LEVELS[4], "e2e4", ["a2a3", "e2e4"], () => 0)` retourne `"e2e4"` ;
  - cadence 3 + 2 : après `start("w")`, 10 s, `press()` → `remaining("w") === 172000`, et le temps des noirs court ;
  - à 0, `flagged()` donne la couleur ; sans horloge, `remaining` donne `null`.
- [ ] `node --test scripts/echecs.test.mjs` : échec. Implémenter. Réussite. Commit `feat: niveaux et cadences`.

### Task 3: Moteur dans un Worker

**Files:** Create `src/echecs/engine.js`. Modify `src/echecs/main.js`, `scripts/test-echecs.mjs`.

**Interfaces:** Consumes `LEVELS`. Produces `createEngine(url: string)` →
`{ ready: Promise<void>, setLevel(level): void, bestMove(fen: string, go: string): Promise<string|null>, cancel(): void }`.
`cancel` envoie `stop` ; toute réponse d'une recherche annulée résout `null`. `ready` échoue après 10 s.

- [ ] Tests qui échouent (dans la page) : `bestMove` sur la position initiale retourne un coup au format `e2e4` ; un `cancel()` suivi d'un nouveau `bestMove` ne rend jamais l'ancien coup ; avec une adresse de moteur absente, la page affiche « Le moteur n'a pas pu démarrer. Le jeu doit être ouvert depuis le site. »
- [ ] Échec, implémentation (protocole UCI : `uci`, `setoption`, `position fen`, `go`, `bestmove`), réussite. Commit `feat: moteur Stockfish`.

### Task 4: Partie complète

**Files:** Create `src/echecs/game.js`, `src/echecs/board.js`. Modify `main.js`, `chess.css`, les deux tests.

**Interfaces:** Consumes `createEngine`, `createClock`, `LEVELS`, `CONTROLS`, `Chess`. Produces
`createGame({ level, control, color, saved? })` → `{ move(from, to, promotion?): boolean, legalFrom(square): string[], fen(), history(), result(): { winner: "w"|"b"|null, reason: string }|null, toJSON() }` ;
`drawBoard(root, game, onMove)`. Sauvegarde : `localStorage["ccf-echecs"]`.

- [ ] Tests `node --test` qui échouent : mat du berger → `winner "w"`, `reason "échec et mat"` ; pat, triple répétition et matériel insuffisant → `winner null` ; drapeau contre un roi seul → nulle ; `createGame({ saved: game.toJSON() })` redonne le même `fen()` et les mêmes temps.
- [ ] Tests dans la page qui échouent : clic `e2` puis `e4` joue le coup et le moteur répond ; la promotion offre quatre choix ; après rechargement la partie reprend ; chaque case est un bouton nommé (« e2, pion blanc ») utilisable au clavier ; aucun défilement horizontal à 390 px.
- [ ] Implémenter : choix du niveau, de la cadence et de la couleur ; liste des coups ; « Nouvelle partie » (confirmation si une partie est en cours) et « Abandonner ». Réussite. Commit `feat: partie d'échecs complète`.

### Task 5: Icône sur le bureau

**Files:** Modify `src/gallery.mjs` (`ICONS.echecs` dessiné en SVG, `APPS`, fenêtre avec `iframe[data-src="echecs/<page>"]`),
`src/page/desktop.js` (chargement à l'ouverture, déjà générique pour `iframe[data-src]`), `src/page/theme.js` (envoyer le thème
aussi à ce cadre et suivre son adresse), `src/page/gallery.css`, `scripts/test-gallery.mjs`, `README.md`, `DESIGN.md`.

- [ ] Tests qui échouent : sept icônes dont « Échecs » ; le cadre n'a pas de `src` avant l'ouverture ; fermer puis rouvrir la fenêtre garde la partie ; changer de thème ne recharge pas le cadre.
- [ ] Implémenter. `npm run build`, `npm run check`, `npm test` : tout réussit. Revue avec l'agent `code-review`.
- [ ] Essai par le propriétaire (surtout les niveaux 500 et 1000), puis commit `feat: app Échecs sur le bureau`.
