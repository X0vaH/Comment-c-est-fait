// Page des échecs : assemble la partie, l'horloge, le moteur et l'échiquier. Rien n'est envoyé : tout reste dans le navigateur.
import { ask, followDesk, make } from "../_commun/app.js";
import { drawBoard } from "./board.js";
import { CONTROLS } from "./clock.js";
import { createEngine } from "./engine.js";
import { createGame, toFrench } from "./game.js";
import { LEVELS, pickMove } from "./levels.js";

const KEY = "ccf-echecs";
const THINK_MS = 350; // pause avant la réponse, pour que le coup ne tombe pas d'un coup sec
const levelName = (l) => (l.elo === 9999 ? "Maximum" : `Elo visé ${l.elo}`);

// Fenêtre fermée ou réduite : la partie est en pause. Elle repart quand on la montre de nouveau.
const isVisible = followDesk((visible) => {
  if (!game || ended) return;
  if (visible) game.resume();
  else { game.clock.pause(); save(); }
});
// Sans cette sauvegarde, un rechargement rendrait le temps passé à réfléchir.
addEventListener("pagehide", () => { if (game && !ended) save(); });
const app = document.getElementById("ch-app");
const engine = createEngine("stockfish-19-lite-single.js");
let game = null;
let ticket = 0; // une réponse du moteur qui ne correspond plus au ticket est ignorée
let ended = false;
let starting = false; // « Commencer » en attente du moteur : les clics suivants sont ignorés

// ---------- Interface ----------
const select = (id, label, options) => {
  const wrap = make("label", "ch-field", label);
  const s = make("select");
  s.id = id;
  for (const [value, text] of options) s.append(Object.assign(make("option", "", text), { value }));
  wrap.append(s);
  return [wrap, s];
};
const [levelField, levelSelect] = select("ch-level", "Niveau", LEVELS.map((l) => [l.elo, levelName(l)]));
const [controlField, controlSelect] = select("ch-control", "Cadence", CONTROLS.map((c) => [c.id, c.label]));
levelSelect.value = "1000";
controlSelect.value = "10+0";
const colorSet = make("fieldset", "ch-field");
colorSet.append(make("legend", "", "Couleur"));
for (const [value, text] of [["w", "Blancs"], ["b", "Noirs"], ["random", "Au hasard"]]) {
  const label = make("label", "ch-radio");
  const input = Object.assign(make("input"), { type: "radio", name: "ch-color", value, checked: value === "w" });
  label.append(input, ` ${text}`);
  colorSet.append(label);
}
const startButton = Object.assign(make("button", "ch-btn", "Commencer"), { type: "button" });
startButton.dataset.start = "";
const setup = make("section", "ch-setup");
setup.append(levelField, controlField, colorSet, startButton, make("p", "ch-note", "Le niveau est un Elo visé, approximatif. Le moteur joue dans ce navigateur."));

const boardRoot = make("div", "ch-board-wrap");
const clocks = { engine: make("span", "ch-clock"), me: make("span", "ch-clock") };
const names = { engine: make("span", "ch-name"), me: make("span", "ch-name", "Toi") };
const side = (who) => { const row = make("div", `ch-side ch-${who}`); row.append(names[who], clocks[who]); return row; };
const status = make("p", "ch-status");
status.setAttribute("role", "status");
status.setAttribute("aria-live", "polite");
const moves = make("ol", "ch-moves");
moves.setAttribute("aria-label", "Coups joués");
const resignButton = Object.assign(make("button", "ch-btn", "Abandonner"), { type: "button" });
const newButton = Object.assign(make("button", "ch-btn", "Nouvelle partie"), { type: "button" });
resignButton.dataset.resign = "";
newButton.dataset.new = "";
const actions = make("div", "ch-actions");
actions.append(resignButton, newButton);
const play = make("section", "ch-game");
play.hidden = true;
play.append(side("engine"), boardRoot, side("me"), status, moves, actions);
app.replaceChildren(setup, play);

const board = drawBoard(boardRoot, {
  onMove(from, to, promotion) {
    if (!game || game.turn() !== game.color || !game.move(from, to, promotion)) return false;
    afterMove();
    return true;
  },
});

const fmt = (ms) => {
  if (ms == null) return "";
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
function resultText(r) {
  if (!r) {
    const last = game.history().at(-1);
    return game.turn() === game.color ? `${last ? `Dernier coup : ${toFrench(last)}. ` : ""}À toi de jouer.` : "L'ordinateur réfléchit…";
  }
  if (r.winner === null) return `Nulle : ${r.reason}.`;
  return `${r.winner === game.color ? "Tu as gagné" : "Tu as perdu"} : ${r.reason}.`;
}
function paint() {
  const r = game.result();
  board.render(game, { flipped: game.color === "b", interactive: !r && game.turn() === game.color });
  const hist = game.history();
  moves.replaceChildren(...Array.from({ length: Math.ceil(hist.length / 2) }, (_, i) => make("li", "", `${toFrench(hist[2 * i])}${hist[2 * i + 1] ? ` ${toFrench(hist[2 * i + 1])}` : ""}`)));
  status.textContent = resultText(r);
  resignButton.disabled = !!r;
  names.engine.textContent = `Ordinateur · ${levelName(game.level)}`;
  tick();
}
function tick() {
  if (!game) return;
  for (const [who, c] of [["engine", game.color === "w" ? "b" : "w"], ["me", game.color]]) clocks[who].textContent = fmt(game.clock.remaining(c));
  if (!ended && game.result()) finish();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(game.toJSON())); } catch {}
}
function finish() {
  ended = true;
  ticket++;
  engine.cancel();
  game.clock.pause();
  save();
  paint();
}
function afterMove() {
  save();
  paint();
  if (game.result()) return finish();
  if (game.turn() !== game.color) engineMove();
}
async function engineMove() {
  const mine = ++ticket;
  await new Promise((done) => setTimeout(done, THINK_MS));
  if (mine !== ticket) return;
  const best = await engine.bestMove(game.fen(), game.level.go);
  if (mine !== ticket || best === null) return;
  const uci = pickMove(game.level, best, game.legalUci());
  if (game.move(uci.slice(0, 2), uci.slice(2, 4), uci[4])) afterMove();
}

// ---------- Parties ----------
async function begin({ level, control, color, start }) {
  if (starting) return;
  starting = true;
  ticket++;
  engine.cancel();
  try { await engine.ready; } finally { starting = false; }
  const chosen = LEVELS.find((l) => l.elo === Number(level));
  engine.setLevel(chosen);
  game = createGame({ level: chosen, control: CONTROLS.find((c) => c.id === control), color: color === "random" ? (Math.random() < 0.5 ? "w" : "b") : color, start });
  ended = false;
  setup.hidden = true;
  play.hidden = false;
  save();
  paint();
  if (game.turn() !== game.color) engineMove();
}
async function restore() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!saved?.moves) return;
  try {
    game = createGame(saved);
  } catch {
    game = null;
    return;
  }
  await engine.ready;
  engine.setLevel(game.level);
  ended = !!game.result();
  if (isVisible()) game.resume();
  setup.hidden = true;
  play.hidden = false;
  paint();
  if (!ended && game.turn() !== game.color) engineMove();
}

startButton.addEventListener("click", () => begin({ level: levelSelect.value, control: controlSelect.value, color: app.querySelector("[name=ch-color]:checked").value }));
resignButton.addEventListener("click", async () => {
  const asked = game;
  if (!game || game.result() || !(await ask("Abandonner la partie ?", "Abandonner"))) return;
  if (game !== asked || game.result()) return; // finie au temps pendant la question
  game.resign();
  finish();
});
newButton.addEventListener("click", async () => {
  if (game && !game.result() && !(await ask("Quitter la partie en cours ?", "Quitter"))) return;
  ticket++;
  engine.cancel();
  game?.clock.pause();
  try { localStorage.removeItem(KEY); } catch {}
  game = null;
  play.hidden = true;
  setup.hidden = false;
});
setInterval(tick, 250);

engine.ready.then(restore, () => {
  app.textContent = "Le moteur n'a pas pu démarrer. Le jeu doit être ouvert depuis le site.";
  app.setAttribute("role", "alert");
});
globalThis.echecs = { engine, createEngine, begin, game: () => game };
document.body.dataset.ready = "oui";
