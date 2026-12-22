// Terminal : une invite avec quelques commandes, et le donjon (donjon.js) joué au clavier ou avec les boutons.
import { followDesk, make } from "../_commun/app.js";
import { draw, MOVES, newDungeon, restore, step } from "./donjon.js";

const KEY = "ccf-donjon";
const PROMPT = "C:\\Alex>";
const SOURCE = "https://github.com/X0vaH/donjon-console";
const KEYS = { ArrowUp: "haut", ArrowDown: "bas", ArrowLeft: "gauche", ArrowRight: "droite", " ": "attendre" };

followDesk();
const app = document.getElementById("tm-app");
const screen = make("div", "tm-screen");
screen.setAttribute("role", "log");
const form = make("form", "tm-prompt");
const input = make("input");
Object.assign(input, { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, maxLength: 200 });
input.setAttribute("aria-label", "Commande");
form.append(make("span", "", PROMPT), input);

const play = make("section", "tm-play");
play.hidden = true;
play.setAttribute("aria-label", "Donjon");
const left = make("p");
left.setAttribute("role", "status");
left.style.margin = "0";
const map = make("pre", "tm-map");
map.tabIndex = 0;
map.setAttribute("aria-label", "Carte du donjon : flèches pour bouger, espace pour attendre, Échap pour sauvegarder, Q pour abandonner");
const keys = make("div", "tm-keys");
play.append(left, map, keys);
app.replaceChildren(screen, play, form);

const print = (text = "", cls = "") => {
  const p = screen.appendChild(make("p", cls, text));
  screen.scrollTop = screen.scrollHeight;
  return p;
};

// ---------- Donjon ----------
let dungeon = null; // partie en cours à l'écran
const forget = () => { try { localStorage.removeItem(KEY); } catch {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(dungeon)); } catch {} };
const load = () => { try { return restore(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } };

function paint() {
  const n = dungeon.treasures.length;
  left.textContent = `[AH] ${n} trésor${n > 1 ? "s" : ""} restant${n > 1 ? "s" : ""}`;
  map.replaceChildren(...draw(dungeon).flatMap((runs) => [...runs.map(({ kind, text }) => (kind === "empty" ? text : make("span", `tm-${kind}`, text))), "\n"]));
}
// Taille du texte : toute la carte tient dans la fenêtre, sans défilement.
function fit() {
  if (!dungeon) return;
  const columns = (dungeon.width + 2) * 2;
  const rows = dungeon.height + 2;
  const height = app.clientHeight - left.offsetHeight - keys.offsetHeight - 60;
  map.style.setProperty("--fit", `${Math.max(5, Math.min(18, app.clientWidth / columns / 0.61, height / rows / 1.2)).toFixed(2)}px`);
}
new ResizeObserver(fit).observe(app);

function startGame() {
  const saved = load();
  dungeon = saved ?? newDungeon();
  print(saved ? "[AH] Partie reprise." : "[AH] Ramasse tous les trésors (TT). Évite les pièges (XX) et le monstre (MM).");
  form.hidden = true;
  play.hidden = false;
  save();
  paint();
  fit();
  map.focus();
}
function leave(...lines) {
  dungeon = null;
  play.hidden = true;
  form.hidden = false;
  for (const line of lines) print(line);
  print("[AH] Au revoir!");
  print("Tape « donjon » pour rejouer.");
  input.focus();
}
const ENDS = {
  victoire: "[AH] Bravo, vous avez réussi la quête!",
  piège: "[AH] Hélas, vous êtes tombé dans un piège...",
  monstre: "[AH] Hélas, vous êtes mort... La vie est si courte!",
};
function act(action) {
  if (!dungeon) return;
  if (action === "sauver") return leave("[AH] Nous continuerons plus tard..."); // déjà gardée à chaque tour
  if (action === "abandon") {
    forget();
    return leave("[AH] Quel dommage d'abandonner!");
  }
  const turn = step(dungeon, action);
  dungeon = turn.dungeon;
  paint();
  if (!turn.end) return save();
  forget();
  screen.append(map.cloneNode(true)); // la dernière image reste dans le terminal
  screen.lastChild.removeAttribute("tabindex");
  screen.lastChild.setAttribute("aria-hidden", "true");
  leave(ENDS[turn.end]);
}
for (const [label, name, action] of [["↑", "Haut", "haut"], ["↓", "Bas", "bas"], ["←", "Gauche", "gauche"], ["→", "Droite", "droite"], ["Espace", "Attendre un tour", "attendre"], ["Échap", "Sauvegarder et quitter", "sauver"], ["Q", "Abandonner", "abandon"]]) {
  const b = make("button", "btn", label);
  b.type = "button";
  b.title = name;
  b.dataset.act = action;
  b.setAttribute("aria-label", name);
  b.addEventListener("click", () => { act(action); if (dungeon) map.focus(); });
  keys.append(b);
}
document.addEventListener("keydown", (e) => {
  if (!dungeon || e.ctrlKey || e.metaKey || e.altKey) return;
  // Espace sur un bouton l'active déjà.
  if (e.key === " " && e.target.closest?.("button")) return;
  const action = KEYS[e.key] ?? (e.key === "Escape" ? "sauver" : e.key.toLowerCase() === "q" ? "abandon" : null);
  if (!action) return;
  e.preventDefault();
  act(action);
});

// ---------- Commandes ----------
const COMMANDS = {
  aide: ["cette liste", () => { for (const [name, [what]] of Object.entries(COMMANDS)) print(`  ${name.padEnd(9)} ${what}`); }],
  donjon: ["jouer, ou reprendre la partie sauvegardée", startGame],
  regles: ["les règles et les touches", () => {
    for (const line of ["  HH  toi, le héros", "  TT  un trésor : ramasse-les tous pour gagner", "  XX  un piège : partie perdue", "  MM  le monstre : il avance vers toi à chaque tour", "", "  Flèches : bouger    Espace : attendre    Échap : sauvegarder et quitter    Q : abandonner"]) print(line);
  }],
  code: ["le code C# d'origine", () => {
    const a = Object.assign(make("a", "", SOURCE), { href: SOURCE, target: "_blank", rel: "noopener" });
    print("  Écrit en C# au cégep en 2022, porté en JavaScript pour ce bureau : ").append(a);
  }],
  effacer: ["vider l'écran", () => screen.replaceChildren()],
};
const ALIASES = { help: "aide", "?": "aide", règles: "regles", cls: "effacer", clear: "effacer", jouer: "donjon" };
const past = []; // commandes tapées, avec ↑ et ↓
let at = 0;
function run(text) {
  print(`${PROMPT} ${text}`, "tm-echo");
  const name = text.trim().toLowerCase();
  if (!name) return;
  past.push(text);
  at = past.length;
  const command = Object.hasOwn(ALIASES, name) ? ALIASES[name] : name;
  if (Object.hasOwn(COMMANDS, command)) COMMANDS[command][1]();
  else print(`« ${text.trim()} » n'est pas une commande. Tape « aide » pour voir la liste.`);
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value;
  input.value = "";
  run(text);
});
input.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
  input.value = past[at] ?? "";
});
// Un clic dans le terminal ramène à l'invite, sauf si on sélectionne du texte.
screen.addEventListener("click", () => { if (!dungeon && !String(getSelection())) input.focus(); });

print("Terminal d'Alex. Tape « aide » pour voir les commandes.");
run("donjon");
globalThis.donjon = { act, state: () => dungeon, load: (d) => { dungeon = d; paint(); fit(); }, moves: Object.keys(MOVES) };
document.body.dataset.ready = "oui";
