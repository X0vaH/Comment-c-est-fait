// ---------- Bureau : icônes déplaçables, fenêtres, prompt d'un nouveau modèle ----------
const desk = document.querySelector(".dk");
const wins = new Map([...desk.querySelectorAll(".dk-win")].map((w) => [w.dataset.app, w]));
const wide = matchMedia("(min-width: 760px)");
const STORE = "ccf-icones";
let top = 10;
let opener = null;

function front(w) {
  w.style.zIndex = ++top;
}
function open(id, from) {
  const w = wins.get(id);
  if (!w) return;
  // Le site n'est chargé que lorsqu'on ouvre sa fenêtre.
  const frame = w.querySelector("iframe[data-src]");
  if (frame) { frame.src = frame.dataset.src; frame.removeAttribute("data-src"); }
  // Petit écran : une seule fenêtre à la fois.
  if (!wide.matches) for (const other of wins.values()) other.hidden = true;
  w.hidden = false;
  front(w);
  if (from) { opener = from; w.focus(); }
}
function close(w) {
  w.hidden = true;
  if (opener?.offsetParent) opener.focus();
}

// Déplacement à la souris ou au doigt ; « done(true) » quand l'élément a vraiment bougé.
function drag(handle, el, done) {
  handle.addEventListener("pointerdown", (e) => {
    if (!wide.matches || e.button || e.target.closest(".dk-close")) return;
    const sx = e.clientX - el.offsetLeft, sy = e.clientY - el.offsetTop;
    let moved = false;
    const move = (m) => {
      if (!moved && Math.hypot(m.clientX - sx - el.offsetLeft, m.clientY - sy - el.offsetTop) < 5) return;
      moved = true;
      el.style.left = `${Math.max(0, Math.min(desk.clientWidth - 60, m.clientX - sx))}px`;
      el.style.top = `${Math.max(0, Math.min(desk.clientHeight - 40, m.clientY - sy))}px`;
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      done?.(moved);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
  });
}

let saved = {};
try { saved = JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch {}
desk.querySelectorAll(".dk-icons li").forEach((li, i) => {
  const button = li.firstElementChild;
  const id = button.dataset.open;
  const [x, y] = saved[id] ?? [12, 12 + i * 96];
  li.style.left = `${x}px`;
  li.style.top = `${y}px`;
  drag(button, li, (moved) => {
    if (!moved) return;
    button.dataset.moved = "";
    setTimeout(() => delete button.dataset.moved);
    saved[id] = [li.offsetLeft, li.offsetTop];
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch {}
  });
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (b && !("moved" in b.dataset)) open(b.dataset.open, b);
});
let n = 0;
for (const w of wins.values()) {
  w.hidden = true;
  w.style.setProperty("--n", n++);
  w.addEventListener("pointerdown", () => front(w));
  w.querySelector(".dk-close").addEventListener("click", () => close(w));
  w.addEventListener("keydown", (e) => { if (e.key === "Escape") close(w); });
  drag(w.querySelector(".dk-bar"), w);
}
// « Mes créations » depuis une anatomie : index.html#creations
const fromHash = () => open(location.hash.slice(1));
addEventListener("hashchange", fromHash);
open("bienvenue");
fromHash();

// ---------- Menu démarrer et calendrier ----------
const EVENTS = __EVENTS__;
const startButton = document.querySelector(".xp-start");
const startMenu = document.querySelector(".xp-menu");
const clock = document.querySelector(".xp-clock");
const cal = document.querySelector(".xp-cal");
const popups = [[startButton, startMenu], [clock, cal]];
function toggle(button, popup, show = popup.hidden) {
  for (const [b, p] of popups) { p.hidden = true; b.setAttribute("aria-expanded", "false"); }
  popup.hidden = !show;
  button.setAttribute("aria-expanded", String(show));
}
let month;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const day = (s) => new Date(`${s}T12:00:00`);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function drawMonth() {
  cal.querySelector("strong").textContent = month.toLocaleDateString("fr-CA", { month: "long", year: "numeric" });
  const body = cal.querySelector("tbody");
  body.textContent = "";
  const first = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let i = 0, row; i < first + days; i++) {
    if (i % 7 === 0) row = body.appendChild(el("tr", ""));
    const td = row.appendChild(el("td", i < first ? "" : String(i - first + 1)));
    if (i < first) continue;
    const date = iso(new Date(month.getFullYear(), month.getMonth(), i - first + 1));
    const found = EVENTS.filter((e) => e.date === date);
    if (date === iso(new Date())) td.dataset.today = "";
    if (found.length) { td.dataset.event = ""; td.title = found.map((e) => e.titre).join(", "); }
  }
}
const eventList = cal.querySelector("ul");
for (const e of [...EVENTS].sort((a, b) => b.date.localeCompare(a.date))) {
  const li = eventList.appendChild(el("li", ""));
  const when = li.appendChild(el("button", day(e.date).toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" })));
  when.type = "button";
  when.addEventListener("click", () => { month = new Date(day(e.date).getFullYear(), day(e.date).getMonth(), 1); drawMonth(); });
  const name = li.appendChild(el(e.href ? "a" : "span", e.titre));
  if (e.href) name.setAttribute("href", e.href);
}
for (const b of cal.querySelectorAll("[data-month]")) b.addEventListener("click", () => { month = new Date(month.getFullYear(), month.getMonth() + Number(b.dataset.month), 1); drawMonth(); });
startButton.addEventListener("click", () => toggle(startButton, startMenu));
clock.addEventListener("click", () => {
  month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  drawMonth();
  toggle(clock, cal);
});
startMenu.addEventListener("click", () => toggle(startButton, startMenu, false));
document.addEventListener("pointerdown", (e) => {
  for (const [b, p] of popups) if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) toggle(b, p, false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") for (const [b, p] of popups) if (!p.hidden) { toggle(b, p, false); b.focus(); }
});
const tick = () => {
  const now = new Date();
  const date = now.toLocaleDateString("fr-CA", { weekday: "short", day: "numeric", month: "short" });
  clock.textContent = `${date} · ${now.toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}`;
  clock.title = now.toLocaleDateString("fr-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};
tick();
setInterval(tick, 15000);

// ---------- Fonds d'écran : des fichiers du propriétaire, gardés dans son navigateur seulement ----------
const wallWin = wins.get("fond");
const wallStatus = wallWin.querySelector("[role=status]");
const wallList = wallWin.querySelector(".dk-walls");
const ACTIVE = "ccf-fond";
let wall = null;
function media(file, className) {
  const node = document.createElement(file.type.startsWith("video/") ? "video" : "img");
  node.className = className;
  node.alt = "";
  Object.assign(node, { muted: true, loop: true, playsInline: true });
  node.src = URL.createObjectURL(file);
  return node;
}
function showWall(file) {
  if (wall) { URL.revokeObjectURL(wall.src); wall.remove(); wall = null; }
  if (!file) return;
  wall = media(file, "dk-wall");
  if (wall.play) wall.autoplay = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  desk.prepend(wall);
}
function store(mode, run) {
  const request = indexedDB.open("ccf", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("fond");
  request.onsuccess = () => run(request.result.transaction("fond", mode).objectStore("fond"));
}
let current = "fichier"; // clé du premier fond gardé, avant l'historique
try { current = localStorage.getItem(ACTIVE) ?? current; } catch {}
function choose(key) {
  current = key;
  try { localStorage.setItem(ACTIVE, key); } catch {}
  loadWalls();
}
function loadWalls() {
  store("readonly", (s) => {
    const keys = s.getAllKeys();
    const files = s.getAll();
    files.onsuccess = () => {
      showWall(files.result[keys.result.indexOf(current)]);
      for (const old of wallList.querySelectorAll("img,video")) URL.revokeObjectURL(old.src);
      wallList.textContent = "";
      files.result.forEach((file, i) => {
        const key = keys.result[i];
        const li = wallList.appendChild(document.createElement("li"));
        const pick = li.appendChild(document.createElement("button"));
        pick.type = "button";
        pick.className = "dk-pick";
        pick.setAttribute("aria-pressed", String(key === current));
        pick.append(media(file, "dk-thumb"), Object.assign(document.createElement("span"), { textContent: file.name }));
        pick.addEventListener("click", () => choose(key));
        const remove = li.appendChild(document.createElement("button"));
        remove.type = "button";
        remove.className = "dk-btn";
        remove.textContent = "Supprimer";
        remove.addEventListener("click", () => {
          store("readwrite", (w) => { w.delete(key).onsuccess = () => choose(key === current ? "" : current); });
        });
      });
    };
  });
}
loadWalls();
wallWin.querySelector("[data-wall]").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const key = `f${Date.now()}`;
  store("readwrite", (s) => { s.put(file, key).onsuccess = () => { choose(key); wallStatus.textContent = "Fond d'écran changé."; }; });
  e.target.value = "";
});
wallWin.querySelector("[data-wall-reset]").addEventListener("click", () => {
  choose("");
  wallStatus.textContent = "";
});

// ---------- Paramètres : couleur de la barre des tâches et bouton Windows ----------
const PREFS = "ccf-barre";
const bar = document.querySelector(".xp-bar");
const settings = wins.get("parametres");
const colorInput = settings.querySelector("input[type=color]");
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem(PREFS)) ?? {}; } catch {}
function applyPrefs() {
  const style = ["xp", "7", "10", "11"].includes(prefs.style) ? prefs.style : "xp";
  bar.dataset.style = style;
  document.body.dataset.os = style;
  settings.querySelector(`input[value="${style}"]`).checked = true;
  if (/^#[0-9a-f]{6}$/i.test(prefs.color ?? "")) {
    bar.style.setProperty("--bar", prefs.color);
    // Texte noir sur une couleur claire, blanc sur une couleur foncée
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(prefs.color.slice(i, i + 2), 16));
    bar.style.setProperty("--bar-ink", r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111" : "#fff");
  } else {
    bar.style.removeProperty("--bar");
    bar.style.removeProperty("--bar-ink");
  }
  colorInput.value = prefs.color ?? { xp: "#245edb", 7: "#2b4d73", 10: "#101010", 11: "#e8eef6" }[style];
}
function savePrefs(change) {
  Object.assign(prefs, change);
  try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch {}
  applyPrefs();
}
for (const radio of settings.querySelectorAll("input[type=radio]")) radio.addEventListener("change", () => savePrefs({ style: radio.value }));
colorInput.addEventListener("input", () => savePrefs({ color: colorInput.value }));
settings.querySelector("[data-color-reset]").addEventListener("click", () => savePrefs({ color: undefined }));
applyPrefs();

// ---------- Nouveau modèle : le texte devient un prompt. Rien n'est envoyé. ----------
const form = desk.querySelector(".dk-form");
const result = desk.querySelector(".dk-result");
const output = result.querySelector("textarea");
const status = result.querySelector("[role=status]");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.querySelector("input").value.trim();
  const wish = form.querySelector("textarea").value.trim();
  if (!name) return;
  output.value = [
    `Crée une nouvelle création pour « Comment c'est fait? » : ${name}.`,
    wish ? `Ce que je veux voir : ${wish}` : "",
    "",
    "Suis CLAUDE.md et creations/README.md (ajoute la date du jour dans « cree »). Utilise les sous-agents, un après l'autre :",
    "1. collect-data : recherche web avec la skill anthropic-skills:deep-research, sources officielles lues et vérifiées, dossier data/research/<slug>.md. Ne devine et n'invente rien ; une donnée absente est « indisponible ».",
    "2. anatomy : inventaire des pièces, dessin (isométrique pour le mécanique, planches par couches pour le vivant), fiches en français et en anglais, entrée dans creations/creations.json.",
    "3. code-review : relis et corrige.",
    "",
    "Vérifie avec npm run build, npm run check et npm test (npm run audit et npm run lines si le dessin est isométrique), puis npm run preview et npm run build. Montre-moi le résultat avant de committer.",
  ].join("\n");
  result.hidden = false;
  status.textContent = "";
  output.focus();
});
result.querySelector("[data-copy]").addEventListener("click", async () => {
  output.select();
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "Copié.";
  } catch {
    status.textContent = "Texte sélectionné : fais Ctrl+C.";
  }
});
