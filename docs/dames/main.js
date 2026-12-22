// Page des dames : noms des joueurs, damier et partie (damier.js). Tout reste dans le navigateur.
import { ask, followDesk, make } from "../_commun/app.js";
import { createGame, numberAt } from "./damier.js";

const KEY = "ccf-dames";
const COLOR = { b: "blanc", n: "noir" };
followDesk();
const app = document.getElementById("da-app");
let game = null;
let names = { b: "", n: "" };
let selected = null;

const button = (text, cls = "btn") => Object.assign(make("button", cls, text), { type: "button" });

// ---------- Noms des joueurs ----------
const setup = make("form", "da-setup");
const fields = {};
for (const [color, label] of [["b", "Joueur 1 (blancs)"], ["n", "Joueur 2 (noirs)"]]) {
  const wrap = make("label", "", label);
  fields[color] = Object.assign(make("input"), { name: color, required: true, maxLength: 20, autocomplete: "off", value: color === "b" ? "Joueur 1" : "Joueur 2" });
  wrap.append(fields[color]);
  setup.append(wrap);
}
const startButton = Object.assign(make("button", "btn btn-main", "Commencer le jeu"));
setup.append(startButton, make("p", "", "Deux joueurs, sur le même écran. Les blancs commencent. La prise n'est pas obligatoire."));

// ---------- Damier ----------
const play = make("section", "da-game");
play.hidden = true;
const players = make("div", "da-players");
const tags = { b: make("span"), n: make("span") };
players.append(tags.b, tags.n);
const holder = make("div", "da-board");
const grid = make("div", "da-grid");
grid.setAttribute("role", "group");
grid.setAttribute("aria-label", "Damier");
holder.append(grid);
const status = make("p", "da-status");
status.setAttribute("role", "status");
const undoButton = button("Annuler coup");
const newButton = button("Nouvelle partie");
undoButton.dataset.undo = "";
newButton.dataset.new = "";
const actions = make("div", "da-actions");
actions.append(undoButton, newButton);
play.append(players, holder, status, actions);
app.replaceChildren(setup, play);

const squares = new Map();
for (let row = 0; row < 10; row++) {
  for (let col = 0; col < 10; col++) {
    const n = numberAt(row, col);
    const cell = grid.appendChild(n ? button("", "da-sq") : make("span"));
    if (!n) continue;
    cell.dataset.sq = n;
    cell.tabIndex = n === 31 ? 0 : -1; // une seule case dans l'ordre de tabulation ; les flèches font le reste
    cell.addEventListener("click", () => click(n));
    squares.set(n, cell);
  }
}
function focusSquare(n) {
  for (const [m, cell] of squares) cell.tabIndex = m === n ? 0 : -1;
  squares.get(n).focus();
}
grid.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 }[e.key];
  const from = Number(e.target.dataset?.sq);
  if (!step || !from) return;
  e.preventDefault();
  if (squares.has(from + step)) focusSquare(from + step);
});

function click(n) {
  if (selected && game.move(selected, n)) {
    selected = null;
    save();
  } else {
    selected = n !== selected && game.destinations(n).length ? n : null;
  }
  paint();
  focusSquare(n);
}
function paint() {
  const winner = game.winner();
  const targets = selected ? game.destinations(selected).map((d) => d.to).sort((a, b) => a - b) : [];
  const last = game.lastMove();
  for (const [n, cell] of squares) {
    const piece = game.piece(n);
    const kind = piece ? `${piece.king ? "dame" : "pion"} ${piece.color === "n" ? (piece.king ? "noire" : "noir") : piece.king ? "blanche" : "blanc"}` : "vide";
    cell.replaceChildren(make("small", "", String(n)), ...(piece ? [make("span", `da-piece ${piece.color}`, piece.king ? "♛" : "")] : []));
    cell.setAttribute("aria-label", `${n}, ${kind}${targets.includes(n) ? ", accessible" : ""}`);
    cell.toggleAttribute("data-selected", n === selected);
    cell.toggleAttribute("data-target", targets.includes(n));
    cell.toggleAttribute("data-last", last?.from === n || last?.to === n);
    cell.disabled = !!winner;
  }
  for (const color of ["b", "n"]) {
    tags[color].textContent = `${names[color]} (${COLOR[color]}s) : ${game.count(color)}`;
    tags[color].toggleAttribute("data-turn", !winner && game.turn() === color);
  }
  status.textContent = winner
    ? `${names[winner]} gagne la partie !`
    : `Au tour de ${names[game.turn()]} (${COLOR[game.turn()]}s).${targets.length ? ` Mouvements possibles : ${targets.join(", ")}.` : ""}`;
  undoButton.disabled = !last;
}

// ---------- Parties ----------
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ names, ...game.toJSON() })); } catch {}
}
function show(playing) {
  setup.hidden = playing;
  play.hidden = !playing;
  if (playing) paint();
}
setup.addEventListener("submit", (e) => {
  e.preventDefault();
  names = { b: fields.b.value.trim() || "Joueur 1", n: fields.n.value.trim() || "Joueur 2" };
  game = createGame();
  selected = null;
  save();
  show(true);
});
undoButton.addEventListener("click", () => {
  game.undo();
  selected = null;
  save();
  paint();
});
newButton.addEventListener("click", async () => {
  if (game.lastMove() && !game.winner() && !(await ask("Quitter la partie en cours ?", "Quitter"))) return;
  try { localStorage.removeItem(KEY); } catch {}
  game = null;
  show(false);
});

// Une sauvegarde abîmée est ignorée.
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved) {
    game = createGame(saved);
    names = { b: String(saved.names.b), n: String(saved.names.n) };
    show(true);
  }
} catch {
  show(false);
}
globalThis.dames = { game: () => game };
document.body.dataset.ready = "oui";
