// App Échecs : pilote docs/echecs/ dans Chrome sans tête, servi en HTTP (un Worker ne démarre pas depuis un fichier).
// node scripts/test-echecs.mjs
import { check, clean, close, drive, serverState } from "./page-harness.mjs";

const PHONE = ["--width", "390", "--height", "844"];
const wait = (ms) => ["wait", ms];
const READY = ["until", "document.body.dataset.ready === 'oui'", 20000];
const PLAYING = ["until", "globalThis.echecs.game()", 20000];

// ---------- Page ----------
const first = await drive("echecs/index.html", [READY, ["eval", `JSON.stringify([document.querySelector("h1")?.textContent, document.body.dataset.ready, document.documentElement.lang])`]]);
check(first.evals[0] === JSON.stringify(["Échecs", "oui", "fr-CA"]), "page des échecs : titre, bibliothèque de règles chargée, langue", first.evals[0]);
clean(first, "page des échecs");
const dark = await drive("echecs/dark.html", [wait(300), ["eval", "document.body.dataset.theme"]]);
check(dark.evals[0] === "dark", "page sombre", dark.evals[0]);

// ---------- Moteur ----------
const MOVE = "^[a-h][1-8][a-h][1-8][qrbn]?$";
const LEVEL = "{ options: { UCI_LimitStrength: true, UCI_Elo: 1500 } }";
const engine = await drive("echecs/index.html", [READY, ["eval", `(async () => {
  const { engine } = globalThis.echecs;
  await engine.ready;
  engine.setLevel(${LEVEL});
  const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const first = await engine.bestMove(start, "depth 2");
  const slow = engine.bestMove(start, "movetime 5000");
  engine.cancel();
  const cancelled = await slow;
  const t0 = performance.now();
  const next = await engine.bestMove(start, "depth 2");
  return JSON.stringify({ first, cancelled, next, quick: performance.now() - t0 < 3000 });
})()`]]);
const e = JSON.parse(engine.evals[0] ?? "{}");
check(new RegExp(MOVE).test(e.first), "le moteur joue un coup légal au format UCI", e.first);
check(e.cancelled === null, "recherche annulée : null", String(e.cancelled));
check(new RegExp(MOVE).test(e.next) && e.quick, "après une annulation, la recherche suivante répond vite avec son propre coup", JSON.stringify(e));

serverState.block = /stockfish/;
const broken = await drive("echecs/index.html", [["until", "document.querySelector('.ch-alert[role=alert]')", 20000], ["eval", `document.querySelector(".ch-alert").textContent`]]);
serverState.block = null;
check(/^Le moteur n'a pas pu démarrer/.test(broken.evals[0] ?? ""), "moteur introuvable : message clair", broken.evals[0]);

// ---------- Partie complète ----------
const START = `(() => { document.querySelector("#ch-level").value = "500"; document.querySelector("#ch-control").value = "libre"; document.querySelector("[data-start]").click(); return 1; })()`;
const STATE = `JSON.stringify({ hist: globalThis.echecs.game()?.history(), fen: globalThis.echecs.game()?.fen(), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`;
const full = await drive("echecs/index.html", [
  READY, ["eval", START], PLAYING,
  ["eval", `JSON.stringify([document.querySelector("[data-sq=e2]").getAttribute("aria-label"), document.querySelector("[data-sq=e4]").getAttribute("aria-label"), document.querySelectorAll(".ch-sq").length])`],
  ["click", "[data-sq=e2]"], ["eval", `document.querySelectorAll("[data-target]").length`], ["click", "[data-sq=e4]"],
  ["until", `globalThis.echecs.game().history().length >= 2`, 15000], ["eval", STATE],
  ["eval", "location.reload(), 1"], wait(500), ["until", "globalThis.echecs?.game()?.history().length === 2", 20000], ["eval", STATE],
]);
const [labels, targets, played, reloaded] = [JSON.parse(full.evals[1] ?? "[]"), full.evals[2], JSON.parse(full.evals[3] ?? "{}"), JSON.parse(full.evals[5] ?? "{}")];
check(labels[0] === "e2, pion blanc" && labels[1] === "e4, vide" && labels[2] === 64, "64 cases nommées pour le clavier et les lecteurs d'écran", JSON.stringify(labels));
check(targets === 2, "pion sélectionné : deux destinations", String(targets));
check(played.hist?.[0] === "e4" && played.hist.length === 2, "coup joué, puis réponse du moteur", JSON.stringify(played.hist));
check(reloaded.fen === played.fen && reloaded.hist?.length === 2, "après rechargement, la partie reprend", JSON.stringify(reloaded.hist));
clean(full, "partie");

const promo = await drive("echecs/index.html", [
  READY, ["eval", `globalThis.echecs.begin({ level: 500, control: "libre", color: "w", start: "4k3/P7/8/8/8/8/8/4K3 w - - 0 1" }), 1`], PLAYING,
  ["click", "[data-sq=a7]"], ["click", "[data-sq=a8]"],
  ["eval", `JSON.stringify([...document.querySelectorAll("[data-promo]")].map((b) => b.dataset.promo))`],
  ["click", "[data-promo=n]"], wait(300), ["eval", `globalThis.echecs.game().history()[0]`],
]);
check(promo.evals[1] === '["q","r","b","n"]', "promotion : dame, tour, fou ou cavalier", promo.evals[1]);
check(promo.evals[2] === "a8=N", "promotion en cavalier jouée", promo.evals[2]);

// Nouvelle partie pendant que le moteur réfléchit : son ancien coup ne doit jamais tomber dans la nouvelle partie.
const stale = await drive("echecs/index.html", [
  READY, ["eval", `globalThis.echecs.begin({ level: 9999, control: "libre", color: "b" }), 1`], PLAYING, wait(500),
  ["eval", `globalThis.echecs.begin({ level: 500, control: "libre", color: "w" }), 1`], wait(3500),
  ["eval", `JSON.stringify([globalThis.echecs.game().color, globalThis.echecs.game().history().length])`],
]);
check(stale.evals[2] === '["w",0]', "nouvelle partie pendant que le moteur réfléchit : l'ancien coup est ignoré", stale.evals[2]);

const phone = await drive("echecs/index.html", [READY, ["eval", START], PLAYING, ["eval", STATE]], PHONE);
const p = JSON.parse(phone.evals.at(-1) ?? "{}");
check(p.sw <= p.cw, "390 px : pas de défilement horizontal", `${p.sw}/${p.cw}`);
clean(phone, "téléphone");

// ---------- Sons ----------
const heard = await drive("echecs/index.html", [
  READY, ["eval", `globalThis.echecs.begin({ level: 500, control: "libre", color: "w", start: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1" }), 1`], PLAYING,
  ["click", "[data-sq=g6]"], ["click", "[data-sq=g7]"], ["eval", "globalThis.echecs.sounds.played.join()"],
  ["click", "#ch-sound-toggle"], ["eval", "globalThis.echecs.sounds.on"], ["eval", "location.reload(), 1"], wait(500), READY, ["eval", "globalThis.echecs.sounds.on"],
]);
check(heard.evals[1] === "start,mate", "sons : début de partie, puis mat", heard.evals[1]);
check(heard.evals[2] === false && heard.evals[4] === false, "son coupé, et le choix est gardé", JSON.stringify(heard.evals));
clean(heard, "sons");
const files = await drive("echecs/index.html", [READY, ["eval", `(async () => { const { FILES } = await import("./sounds.js"); const c = new AudioContext(); const all = await Promise.all(Object.values(FILES).flat().map(async (f) => (await c.decodeAudioData(await (await fetch("son-" + f + ".mp3")).arrayBuffer())).duration)); return all.every((d) => d > 0.1 && d < 5); })()`]]);
check(files.evals[0] === true, "tous les fichiers de son se lisent", String(files.evals[0]));

// ---------- Barre d'évaluation ----------
const BAR = `document.querySelector("#ch-panel-play .ch-eval")`;
const EVAL = `${BAR}.getAttribute("aria-label")`;
const barRun = await drive("echecs/index.html", [
  READY, ["eval", `globalThis.echecs.begin({ level: 500, control: "libre", color: "w", start: "4k3/8/8/8/8/8/8/QQ2K3 w - - 0 1" }), 1`], PLAYING,
  ["until", `/M\\d+, avantage aux blancs/.test(${EVAL})`, 15000], ["eval", EVAL],
  ["click", "#ch-eval-toggle"], ["eval", `getComputedStyle(${BAR}).display`], ["eval", "location.reload(), 1"], wait(500), READY, PLAYING, ["eval", `getComputedStyle(${BAR}).display`],
]);
check(/M\d+, avantage aux blancs/.test(barRun.evals[1] ?? ""), "barre d'évaluation : mat annoncé pour les blancs", barRun.evals[1]);
check(barRun.evals[2] === "none" && barRun.evals[4] === "none", "barre cachée, et le choix est gardé", JSON.stringify(barRun.evals));
clean(barRun, "barre d'évaluation");

// ---------- À deux sur le même écran ----------
const TOP = `document.querySelector("#ch-panel-play .ch-sq").dataset.sq`;
const LINE = `globalThis.echecs.game().history().join(" ")`;
const PLAY_SQ = (s) => `#ch-panel-play [data-sq=${s}]`;
const STATUS = `document.querySelector(".ch-status").textContent`;
const duoSteps = [["f2", "f3"], ["e7", "e5"], ["g2", "g4"]].flatMap(([a, b]) => [["click", PLAY_SQ(a)], ["click", PLAY_SQ(b)]]);
const duo = await drive("echecs/index.html", [
  READY, ["click", "[name=ch-mode][value=duo]"], ["eval", `getComputedStyle(document.querySelector("#ch-level").parentElement).display`], ["click", "[data-start]"], PLAYING, ["eval", TOP],
  ...duoSteps, ["eval", TOP], ["eval", STATUS],
  ["click", "[data-undo]"], ["eval", LINE], ["click", PLAY_SQ("g2")], ["click", PLAY_SQ("g4")],
  ["eval", "location.reload(), 1"], wait(500), READY, PLAYING, ["eval", `[${LINE}, ${TOP}]`],
  ["click", PLAY_SQ("d8")], ["click", PLAY_SQ("h4")], wait(1200), ["eval", `[${LINE}, ${STATUS}, globalThis.echecs.sounds.played.at(-1), ${EVAL}]`],
  ["eval", "[document.documentElement.scrollWidth, document.documentElement.clientWidth]"],
], PHONE);
const D = duo.evals;
check(D[0] === "none", "à deux : pas de niveau à choisir", D[0]);
check(D[1] === "a8" && D[2] === "h1", "à deux : l'échiquier se tourne vers celui qui joue", `${D[1]} ${D[2]}`);
check(/Aux noirs de jouer/.test(D[3]), "à deux : à qui le tour", D[3]);
check(D[4] === "f3 e5", "à deux : annuler le coup, sans réponse du moteur", D[4]);
check(D[6]?.[0] === "f3 e5 g4" && D[6][1] === "h1", "à deux : la partie reprend après un rechargement", String(D[6]));
check(D[7]?.[0] === "f3 e5 g4 Qh4#" && /Les noirs gagnent/.test(D[7][1]) && D[7][2] === "mate" && /0-1/.test(D[7][3]), "à deux : mat des noirs", String(D[7]));
check(D[8]?.[0] <= D[8]?.[1], "à deux, 390 px : pas de défilement horizontal", String(D[8]));
clean(duo, "à deux");

// ---------- Théorie ----------
const T = "globalThis.echecs.theory";
const HIST = `${T}.lesson().history().join(" ")`;
const CARD = `document.querySelector(".th-card").textContent`;
const until = (js) => ["until", js, 15000];
const drag = (from, to) => `(() => { const el = document.querySelector("#ch-panel-theory [data-sq=${from}]"); const go = (s) => { const r = document.querySelector("#ch-panel-theory [data-sq=" + s + "]").getBoundingClientRect(); return { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true, button: 0, pointerId: 1 }; }; el.dispatchEvent(new PointerEvent("pointerdown", go("${from}"))); dispatchEvent(new PointerEvent("pointermove", go("${to}"))); dispatchEvent(new PointerEvent("pointerup", go("${to}"))); return 1; })()`;
const sq = (s) => `#ch-panel-theory [data-sq=${s}]`;
const lesson = await drive("echecs/index.html", [
  READY, ["click", "#ch-tab-theory"], ["eval", CARD], ["eval", `!!document.querySelector(".ch-arrow")`],
  ["click", sq("e2")], ["click", sq("e4")], until(`${HIST} === "e4 e5"`), ["eval", CARD],
  ["eval", drag("g1", "f3")], until(`${HIST} === "e4 e5 Nf3 Nc6"`),
  // Hors vidéo : verdict de Stockfish, puis reprise
  ["click", sq("a2")], ["click", sq("a3")], until(`/Stockfish (le trouve|y voit)/.test(${CARD})`), ["eval", CARD],
  ["click", ".th-card .main"], ["eval", HIST],
  // Coup déconseillé par la vidéo
  ["eval", `${T}.choose("italienne", "cavalier-a5"), 1`],
  ...[["e2", "e4", "e4 e5"], ["g1", "f3", "e4 e5 Nf3 Nc6"], ["f1", "c4", "e4 e5 Nf3 Nc6 Bc4 Nf6"]].flatMap(([a, b, h]) => [["click", sq(a)], ["click", sq(b)], until(`${HIST} === "${h}"`)]),
  ["click", sq("b1")], ["click", sq("c3")], ["eval", CARD],
  // Continuer avec Stockfish : il répond, puis conseille
  until(`document.querySelectorAll(".th-card button").length === 2`), ["click", ".th-card button:last-child"],
  until(`${T}.lesson().history().length === 8 && /Évaluation/.test(${CARD})`), ["eval", CARD],
]);
const L = lesson.evals;
check(/Selon la vidéo.*Joue e4/.test(L[0]) && L[1] === true, "théorie : premier conseil, avec la flèche", L[0]);
check(/e5.*Joue Cf3/.test(L[2]), "théorie : l'adversaire répond, conseil suivant", L[2]);
check(/La vidéo joue Fc4/.test(L[4]), "théorie : coup hors vidéo jugé par Stockfish, au glisser comme au clic", L[4]);
check(L[5] === "e4 e5 Nf3 Nc6", "théorie : reprendre le coup", L[5]);
check(/Joue d3 d'abord/.test(L[7]), "théorie : coup déconseillé expliqué", L[7]);
check(/Selon Stockfish.*Joue /.test(L[8]), "théorie : Stockfish prend le relais et conseille", L[8]);
clean(lesson, "théorie");

const black = await drive("echecs/index.html", [
  READY, ["click", "#ch-tab-theory"], ["click", "[data-opening=caro-kann]"], until(`${HIST} === "e4"`),
  ["eval", `document.querySelector("#ch-panel-theory .ch-sq").dataset.sq`], ["click", "#th-hints"], ["eval", `[${CARD}, !!document.querySelector(".ch-arrow")]`],
  ["click", sq("c7")], ["click", sq("c6")], until(`${HIST} === "e4 c6 d4"`), ["eval", CARD],
  ["eval", "[document.documentElement.scrollWidth, document.documentElement.clientWidth]"],
], PHONE);
check(black.evals[0] === "h1", "théorie, noirs : échiquier retourné", black.evals[0]);
check(/À toi de jouer/.test(black.evals[1]?.[0]) && black.evals[1][1] === false, "théorie : coup caché sur demande", JSON.stringify(black.evals[1]));
check(/Bon coup : …c6/.test(black.evals[2]), "théorie : bon coup trouvé sans indice", black.evals[2]);
check(black.evals[3]?.[0] <= black.evals[3]?.[1], "théorie, 390 px : pas de défilement horizontal", String(black.evals[3]));
clean(black, "théorie, téléphone");

// ---------- Partie libre ----------
const both = await drive("echecs/dark.html", [
  READY, ["click", "#ch-tab-theory"], ["click", "[data-mode=libre]"], ["click", "[data-opening=caro-kann]"], ["eval", CARD],
  ["click", sq("e2")], ["click", sq("e4")], wait(900), ["eval", `[${HIST}, ${CARD}, !!document.querySelector(".ch-arrow")]`],
  ["click", sq("c7")], ["click", sq("c6")], ["eval", `[${CARD}, document.querySelectorAll(".ch-arrow path").length]`],
  // Hors vidéo : le jeu continue, Stockfish met la flèche et juge le coup
  ["click", sq("h2")], ["click", sq("h4")], until(`/Selon Stockfish.*Noirs : joue/.test(${CARD}) && /Stockfish (le trouve|y voit)|premier choix/.test(${CARD})`), ["eval", `[${CARD}, !!document.querySelector(".ch-arrow")]`],
  ["eval", `document.querySelector(".th-side-col > .ch-actions button").click(), 1`], ["eval", HIST],
], PHONE);
const F = both.evals;
check(/Blancs : joue e4/.test(F[0]), "partie libre : conseil pour les blancs, même avec la Caro-Kann", F[0]);
check(F[1]?.[0] === "e4" && /Noirs : joue …c6/.test(F[1][1]) && F[1][2], "partie libre : pas de réponse automatique, flèche pour les noirs", String(F[1]));
check(/Blancs : joue d4/.test(F[2]?.[0]) && F[2][1] >= 2, "partie libre : une flèche par coup de la vidéo", String(F[2]));
check(/La vidéo joue d4/.test(F[3]?.[0]) && F[3][1], "partie libre : hors vidéo, Stockfish prend le relais", String(F[3]));
check(F[5] === "e4 c6", "partie libre : reculer d'un seul coup", F[5]);
clean(both, "partie libre");

// ---------- Joueurs (réponses de chess.com imitées : le test ne dépend pas du réseau) ----------
const FAKE = `(() => { const base = "https://api.chess.com/pub/player/ana"; const side = (username, result) => ({ username, result, rating: 1200 });
  const known = { [base]: { username: "ana", url: "https://www.chess.com/member/ana", joined: 1600000000, last_online: 1700000000 },
    [base + "/stats"]: { chess_blitz: { last: { rating: 1234 }, best: { rating: 1300, date: 1650000000 }, record: { win: 6, loss: 3, draw: 1 } } },
    [base + "/games/archives"]: { archives: [base + "/games/2026/12"] },
    [base + "/games/2026/12"]: { games: [{ rules: "chess", time_class: "blitz", end_time: 1700000000, url: "javascript:alert(1)", white: side("Ana", "win"), black: side("<b>rival</b>", "resigned") }] } };
  window.fetch = async (url) => ({ ok: url in known, status: url in known ? 200 : 404, json: async () => known[url] }); return 1; })()`;
const PANEL = `document.querySelector("#ch-panel-stats").textContent`;
const find = (name) => [["eval", `document.querySelector("#st-name").value = "${name}", 1`], ["click", ".st-form button"]];
const stats = await drive("echecs/dark.html", [
  READY, ["eval", FAKE], ["click", "#ch-tab-stats"], ...find("Ana"), until(`/Dernières parties/.test(${PANEL})`), ["eval", PANEL],
  ["eval", `document.querySelectorAll('.st-games a, .st-games b').length`], ["eval", "[document.documentElement.scrollWidth, document.documentElement.clientWidth]"],
  ...find("personne"), until(`/Aucun joueur/.test(${PANEL})`), ["eval", `document.querySelector(".st-out").childElementCount`],
], PHONE);
const S = stats.evals;
check(/1234/.test(S[2]) && /10 parties, 60 % gagnées/.test(S[2]) && /Gagnéecontre <b>rival/.test(S[2]), "joueurs : cote, bilan et dernières parties", S[2]);
check(S[3] === 0, "joueurs : ni balise ni lien douteux venus des données", String(S[3]));
check(S[4]?.[0] <= S[4]?.[1], "joueurs, 390 px : pas de défilement horizontal", String(S[4]));
check(S.at(-1) === 0, "joueurs : pseudo inconnu, message sans anciennes stats", String(S.at(-1)));
clean(stats, "joueurs");

// Ouvrir la théorie met la partie en pause.
const paused = await drive("echecs/index.html", [
  READY, ["eval", `globalThis.echecs.begin({ level: 500, control: "5+0", color: "w" }), 1`], PLAYING, ["click", "#ch-tab-theory"],
  ["eval", `window.t = globalThis.echecs.game().clock.remaining("w")`], wait(900), ["eval", `window.t - globalThis.echecs.game().clock.remaining("w")`],
  ["click", "#ch-tab-play"], wait(900), ["eval", `window.t - globalThis.echecs.game().clock.remaining("w")`],
]);
check(paused.evals[2] === 0 && paused.evals[3] > 500, "la théorie met la partie en pause, puis l'horloge repart", JSON.stringify(paused.evals));

close();
