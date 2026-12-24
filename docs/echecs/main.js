// Page des échecs, en trois sections : jouer (ici) et la théorie des ouvertures (theory-view.js).
// Jouer (contre l'ordinateur, ou à deux sur le même écran) assemble la partie, l'horloge, le moteur et l'échiquier. Rien n'est envoyé : tout reste dans le navigateur.
import { ask, followDesk, make } from "../_commun/app.js";
import { createAnalyst } from "./analyst.js";
import { drawBoard } from "./board.js";
import { CONTROLS } from "./clock.js";
import { createEngine } from "./engine.js";
import { barSetting, createEvalBar } from "./evalbar.js";
import { createGame, toFrench } from "./game.js";
import { LEVELS, pickMove } from "./levels.js";
import { sounds } from "./sounds.js";
import { createStats } from "./stats.js";
import { createTheory } from "./theory-view.js";

const KEY = "ccf-echecs";
const THINK_MS = 350; // pause avant la réponse, pour que le coup ne tombe pas d'un coup sec
const levelName = (l) => (l.elo === 9999 ? "Maximum" : `Elo visé ${l.elo}`);

// Fenêtre fermée ou réduite, ou section Théorie ouverte : la partie est en pause. Elle repart quand on la montre de nouveau.
let section = "play";
const isVisible = followDesk(() => sync());
const isPlaying = () => isVisible() && section === "play";
function sync() {
  if (!game || ended) return;
  if (isPlaying()) game.resume();
  else { game.clock.pause(); save(); }
}
// Sans cette sauvegarde, un rechargement rendrait le temps passé à réfléchir.
addEventListener("pagehide", () => { if (game && !ended) save(); });
const app = document.getElementById("ch-app");
const engine = createEngine("stockfish-19-lite-single.js"); // l'adversaire, au niveau choisi
const analyst = createAnalyst("stockfish-19-lite-single.js"); // la barre d'évaluation et la théorie, à pleine force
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
const radios = (name, legend, options) => {
  const set = make("fieldset", "ch-field");
  set.append(make("legend", "", legend));
  for (const [i, [value, text]] of options.entries()) {
    const label = make("label", "ch-radio");
    label.append(Object.assign(make("input"), { type: "radio", name, value, checked: i === 0 }), ` ${text}`);
    set.append(label);
  }
  return set;
};
const picked = (name) => app.querySelector(`[name=${name}]:checked`).value;
const colorSet = radios("ch-color", "Couleur", [["w", "Blancs"], ["b", "Noirs"], ["random", "Au hasard"]]);
const modeSet = radios("ch-mode", "Partie", [["engine", "Contre l'ordinateur"], ["duo", "À deux, sur cet écran"]]);
const turnField = make("label", "ch-turn");
const turnBox = Object.assign(make("input"), { type: "checkbox", id: "ch-turn", checked: true });
turnField.append(turnBox, " Tourner l'échiquier vers celui qui joue");
const note = make("p", "ch-note");
function paintSetup() {
  const duo = picked("ch-mode") === "duo";
  levelField.hidden = duo;
  colorSet.hidden = duo;
  turnField.hidden = !duo;
  note.textContent = duo ? "Chacun joue à son tour, à la souris ou au doigt. Les blancs commencent." : "Le niveau est un Elo visé, approximatif. Le moteur joue dans ce navigateur.";
}
modeSet.addEventListener("change", paintSetup);
const startButton = Object.assign(make("button", "ch-btn", "Commencer"), { type: "button" });
startButton.dataset.start = "";
const setup = make("section", "ch-setup");
setup.append(modeSet, levelField, controlField, colorSet, turnField, startButton, note);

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
const undoButton = Object.assign(make("button", "ch-btn", "Annuler le coup"), { type: "button" });
undoButton.dataset.undo = "";
const actions = make("div", "ch-actions");
actions.append(undoButton, resignButton, newButton);
const play = make("section", "ch-game");
play.hidden = true;
play.append(side("engine"), boardRoot, side("me"), status, moves, actions);
const playPanel = make("div");
playPanel.append(setup, play);
const theoryPanel = make("div");
const theory = createTheory(theoryPanel, { isVisible: () => isVisible() && section === "theory", analyst });

// Onglets : flèches pour passer de l'un à l'autre, comme dans tout groupe d'onglets.
const tabs = make("div", "ch-tabs");
tabs.setAttribute("role", "tablist");
tabs.setAttribute("aria-label", "Sections");
const statsPanel = make("div");
createStats(statsPanel);
const SECTIONS = { play: ["Jouer", playPanel], theory: ["Théorie", theoryPanel], stats: ["Joueurs", statsPanel] };
const ORDER = Object.keys(SECTIONS);
const tabOf = {};
for (const [id, [label, panel]] of Object.entries(SECTIONS)) {
  const tab = Object.assign(make("button", "ch-tab", label), { type: "button", id: `ch-tab-${id}` });
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", `ch-panel-${id}`);
  panel.id = `ch-panel-${id}`;
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  tab.addEventListener("click", () => openSection(id));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    openSection(ORDER[(ORDER.indexOf(id) + (e.key === "ArrowRight" ? 1 : ORDER.length - 1)) % ORDER.length]);
    tabOf[section].focus();
  });
  tabOf[id] = tab;
  tabs.append(tab);
}
const soundButton = Object.assign(make("button", "ch-btn ch-sound", "Son"), { type: "button", id: "ch-sound-toggle" });
const paintSound = () => {
  soundButton.setAttribute("aria-pressed", String(sounds.on));
};
soundButton.addEventListener("click", () => { sounds.toggle(); paintSound(); });
paintSound();
const barButton = Object.assign(make("button", "ch-btn ch-sound", "Évaluation"), { type: "button", id: "ch-eval-toggle" });
barButton.setAttribute("aria-pressed", String(barSetting.on));
barButton.addEventListener("click", () => {
  barSetting.toggle();
  barButton.setAttribute("aria-pressed", String(barSetting.on));
  if (game) evalBar.show(game, isFlipped());
  theory.refreshBar();
});
const toggles = make("div", "ch-toggles");
toggles.append(barButton, soundButton);
const bar = make("div", "ch-bar");
bar.append(tabs, toggles);
app.replaceChildren(bar, playPanel, theoryPanel, statsPanel);
paintSetup();

function openSection(id) {
  section = id;
  for (const [key, [, panel]] of Object.entries(SECTIONS)) {
    panel.hidden = key !== id;
    tabOf[key].setAttribute("aria-selected", String(key === id));
    tabOf[key].tabIndex = key === id ? 0 : -1;
  }
  sync();
  if (id === "theory") theory.open();
  else if (id === "play" && game) evalBar.show(game, isFlipped()); // la théorie a pu vider la file de l'analyste
}

const evalBar = createEvalBar(boardRoot, analyst);
const isFlipped = () => (game.duo ? game.turnBoard && !game.result() && game.turn() === "b" : game.color === "b");
const board = drawBoard(boardRoot, {
  onMove(from, to, promotion) {
    if (!game || game.turn() !== game.color || !game.move(from, to, promotion)) return false;
    sounds.move(game.lastMove(), game.result());
    afterMove();
    return true;
  },
});

const fmt = (ms) => {
  if (ms == null) return "";
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const COLOR = { w: "blancs", b: "noirs" };
function resultText(r) {
  const last = game.history().at(-1);
  if (!r && game.duo) return `${last ? `Dernier coup : ${toFrench(last)}. ` : ""}Aux ${COLOR[game.turn()]} de jouer.`;
  if (!r) {
    return game.turn() === game.color ? `${last ? `Dernier coup : ${toFrench(last)}. ` : ""}À toi de jouer.` : "L'ordinateur réfléchit…";
  }
  if (r.winner === null) return `Nulle : ${r.reason}.`;
  if (game.duo) return `Les ${COLOR[r.winner]} gagnent : ${r.reason}.`;
  return `${r.winner === game.color ? "Tu as gagné" : "Tu as perdu"} : ${r.reason}.`;
}
const sideName = (c) => (c === "w" ? "Blancs" : "Noirs");
const topColor = () => (isFlipped() ? "w" : "b"); // en haut de l'échiquier
function paint() {
  const r = game.result();
  board.render(game, { flipped: isFlipped(), interactive: !r && game.turn() === game.color });
  evalBar.show(game, isFlipped());
  const hist = game.history();
  moves.replaceChildren(...Array.from({ length: Math.ceil(hist.length / 2) }, (_, i) => make("li", "", `${toFrench(hist[2 * i])}${hist[2 * i + 1] ? ` ${toFrench(hist[2 * i + 1])}` : ""}`)));
  status.textContent = resultText(r);
  resignButton.disabled = !!r;
  undoButton.hidden = !game.duo;
  undoButton.disabled = !!r || !hist.length;
  names.engine.textContent = game.duo ? sideName(topColor()) : `Ordinateur · ${levelName(game.level)}`;
  names.me.textContent = game.duo ? sideName(topColor() === "w" ? "b" : "w") : "Toi";
  tick();
}
function tick() {
  if (!game) return;
  for (const [who, c] of [["engine", topColor()], ["me", topColor() === "w" ? "b" : "w"]]) clocks[who].textContent = fmt(game.clock.remaining(c));
  if (!ended && game.result()) {
    if (isPlaying() && game.clock.flagged()) sounds.end(game.result()); // les autres fins ont déjà leur son, celui du coup
    finish();
  }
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
  if (!game.move(uci.slice(0, 2), uci.slice(2, 4), uci[4])) return;
  if (isPlaying()) sounds.move(game.lastMove(), game.result());
  afterMove();
}

// ---------- Parties ----------
async function begin({ level, control, color, start, duo = false, turnBoard = false }) {
  if (starting) return;
  starting = true;
  ticket++;
  engine.cancel();
  try { if (!duo) await engine.ready; } finally { starting = false; }
  const chosen = LEVELS.find((l) => l.elo === Number(level));
  if (!duo) engine.setLevel(chosen);
  analyst.drop();
  game = createGame({ duo, turnBoard, level: chosen, control: CONTROLS.find((c) => c.id === control), color: color === "random" ? (Math.random() < 0.5 ? "w" : "b") : color, start });
  ended = false;
  setup.hidden = true;
  play.hidden = false;
  if (isPlaying()) sounds.play("start");
  save();
  paint();
  if (game.turn() !== game.color) engineMove();
}
async function restore(duoOnly = false) {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!saved?.moves || (duoOnly && !saved.duo)) return;
  try {
    game = createGame(saved);
  } catch {
    game = null;
    return;
  }
  if (!game.duo) engine.setLevel(game.level);
  ended = !!game.result();
  if (isPlaying()) game.resume();
  setup.hidden = true;
  play.hidden = false;
  paint();
  if (!ended && game.turn() !== game.color) engineMove();
}

startButton.addEventListener("click", () => begin({ duo: picked("ch-mode") === "duo", turnBoard: turnBox.checked, level: levelSelect.value, control: controlSelect.value, color: picked("ch-color") }));
undoButton.addEventListener("click", () => {
  if (!game?.undo()) return;
  save();
  paint();
});
resignButton.addEventListener("click", async () => {
  const asked = game;
  if (!game || game.result() || !(await ask("Abandonner la partie ?", "Abandonner"))) return;
  if (game !== asked || game.result()) return; // finie au temps pendant la question
  game.resign();
  sounds.end(game.result());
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

openSection("play");
engine.ready.then(() => restore(), () => {
  // La théorie des vidéos et la partie à deux restent utilisables sans le moteur.
  const message = make("p", "ch-alert", "Le moteur n'a pas pu démarrer : seule la partie à deux est possible. Le jeu doit être ouvert depuis le site.");
  message.setAttribute("role", "alert");
  playPanel.prepend(message);
  modeSet.querySelector("[value=engine]").disabled = true;
  modeSet.querySelector("[value=duo]").checked = true;
  paintSetup();
  restore(true);
});
globalThis.echecs = { engine, createEngine, begin, game: () => game, theory, sounds };
document.body.dataset.ready = "oui";
