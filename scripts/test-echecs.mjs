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
const broken = await drive("echecs/index.html", [["until", "document.querySelector('#ch-app[role=alert]')", 20000], ["eval", `document.getElementById("ch-app").textContent`]]);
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

close();
