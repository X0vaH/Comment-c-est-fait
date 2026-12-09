// ---------- Bureau : icônes déplaçables, fenêtres, prompt d'un nouveau modèle ----------
const desk = document.querySelector(".dk");
const wins = new Map([...desk.querySelectorAll(".dk-win")].map((w) => [w.dataset.app, w]));
const wide = matchMedia("(min-width: 760px)");
const STORE = "ccf-icones";
let top = 10;
let opener = null;

let active = null; // fenêtre au premier plan : un élément du bureau, ou « slug:clé » pour une fenêtre d'une création
function front(w) {
  w.style.zIndex = ++top;
  if (w.dataset?.app) { active = w.dataset.app; drawTasks(); }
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
  w.removeAttribute("data-min");
  front(w);
  if (from) { opener = from; w.focus(); }
}
function close(w) {
  w.hidden = true;
  w.removeAttribute("data-min");
  drawTasks();
  if (opener?.offsetParent) opener.focus();
}

// Déplacement à la souris ou au doigt ; « done(true) » quand l'élément a vraiment bougé.
function drag(handle, el, done) {
  handle.addEventListener("pointerdown", (e) => {
    // Un bouton à l'intérieur de la poignée (fermer, réduire…) ne la déplace pas ; la poignée elle-même peut être un bouton (icône).
    const inner = e.target.closest("button");
    if (!wide.matches || e.button || (inner && inner !== handle) || el.hasAttribute("data-max")) return;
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
  w.querySelector(".dk-min").addEventListener("click", () => minimize(w));
  w.querySelector(".dk-max").addEventListener("click", () => maximize(w));
  w.querySelector(".dk-bar").addEventListener("dblclick", (e) => { if (!e.target.closest("button")) maximize(w); });
  w.addEventListener("keydown", (e) => { if (e.key === "Escape") close(w); });
  drag(w.querySelector(".dk-bar"), w);
}
// ---------- Barre des tâches : réduire, restaurer, agrandir ----------
const bar = document.querySelector(".xp-bar");
const tasks = document.createElement("ul");
tasks.className = "xp-tasks";
tasks.setAttribute("aria-label", "Fenêtres ouvertes");
bar.insertBefore(tasks, bar.querySelector(".xp-tray"));
const creationTasks = new Map(); // slug → [{ key, title, min }]
function minimize(w) {
  w.dataset.min = "";
  if (active === w.dataset.app) active = null;
  drawTasks();
  opener?.offsetParent && opener.focus();
}
function maximize(w) {
  const on = w.toggleAttribute("data-max");
  const b = w.querySelector(".dk-max");
  b.textContent = on ? "❐" : "▢";
  b.title = on ? "Restaurer" : "Agrandir";
  b.setAttribute("aria-label", `${on ? "Restaurer" : "Agrandir"} ${w.querySelector("h2").textContent}`);
  front(w);
}
function task(label, icon, id, pressed, run) {
  const li = tasks.appendChild(document.createElement("li"));
  const b = li.appendChild(document.createElement("button"));
  b.type = "button";
  b.title = label;
  b.setAttribute("aria-pressed", String(pressed));
  if (icon) b.append(icon.cloneNode(true));
  b.append(Object.assign(document.createElement("span"), { textContent: label }));
  b.addEventListener("click", run);
}
function drawTasks() {
  tasks.textContent = "";
  for (const [id, w] of wins) {
    if (w.hidden) continue;
    const shown = !w.hasAttribute("data-min");
    task(w.querySelector("h2").textContent, w.querySelector(".dk-bar svg"), id, shown && active === id, () => {
      if (!shown) { w.removeAttribute("data-min"); front(w); }
      else if (active === id) minimize(w);
      else front(w);
    });
  }
  for (const [slug, list] of creationTasks) {
    const frame = creations.get(slug);
    for (const t of list) {
      const key = `${slug}:${t.key}`;
      task(t.title, null, key, !t.min && active === key, () => { front(frame); active = key; frame.contentWindow.postMessage({ ccf: true, task: t.key }, "*"); });
    }
  }
}

// Chaque création s'ouvre sur le bureau, sans changer de page : son cadre est découpé selon ses fenêtres (frames.js).
// Elle reste ouverte tant qu'on ne ferme pas ses fenêtres. Le cadre reste invisible jusqu'à ce qu'elles soient placées.
const creations = new Map(); // slug → cadre
let opened = 0;
const slugOf = (href) => href.split("/")[0];
function ready(frame) {
  frame.setAttribute("data-ready", "");
  desk.removeAttribute("data-loading");
}
function openCreation(href) {
  let frame = creations.get(slugOf(href));
  if (frame) {
    frame.contentWindow.postMessage({ ccf: true, show: true }, "*");
  } else {
    // name : décalage en cascade des fenêtres de la création suivante
    frame = Object.assign(document.createElement("iframe"), { className: "dk-creation", name: `ccf-${opened++ % 5}`, src: href, title: "Création ouverte" });
    creations.set(slugOf(href), frame);
    desk.setAttribute("data-loading", "");
    // Filet : une page sans fenêtres (petit écran) s'affiche dès son chargement.
    frame.addEventListener("load", () => setTimeout(() => ready(frame), 400));
    desk.append(frame);
  }
  front(frame);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest(".mv-card a, .xp-cal a");
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  openCreation(a.getAttribute("href"));
});
addEventListener("message", (e) => {
  const [slug, frame] = [...creations].find(([, f]) => f.contentWindow === e.source) ?? [];
  if (!frame || !e.data?.ccf) return;
  if (e.data.closed) {
    frame.remove();
    creations.delete(slug);
    creationTasks.delete(slug);
    drawTasks();
    return;
  }
  if (e.data.front) { front(frame); active = `${slug}:${e.data.key}`; drawTasks(); }
  if (Array.isArray(e.data.tasks)) { creationTasks.set(slug, e.data.tasks); drawTasks(); }
  // Marge pour les ombres ; sans rectangles (petit écran), le cadre reste entier.
  if (Array.isArray(e.data.rects)) {
    frame.style.clipPath = !e.data.rects.length ? "inset(0 100% 100% 0)" : `path("${e.data.rects.map((r) => { const [x, y, w, h] = r.map(Number); return `M${x - 8} ${y - 8}h${w + 22}v${h + 22}h${-w - 22}z`; }).join("")}")`;
    ready(frame);
  }
});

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
const settings = wins.get("parametres");
const colorInput = settings.querySelector("input[type=color]");
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem(PREFS)) ?? {}; } catch {}
function applyPrefs() {
  const style = ["xp", "7"].includes(prefs.style) ? prefs.style : "xp";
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
  colorInput.value = prefs.color ?? { xp: "#245edb", 7: "#2b4d73" }[style];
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
  // Seulement la demande : la procédure est dans CLAUDE.md et les consignes dans .claude/agents/.
  output.value = [`Nouveau modèle : ${name}.`, wish ? `Ce que je veux voir : ${wish}` : "", "Suis la procédure « Nouveau modèle » de CLAUDE.md."].filter(Boolean).join("\n");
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

// ---------- Notes (gardées dans le navigateur) et menu du clic droit sur le fond du bureau ----------
const NOTES = "ccf-notes";
let notes = [];
try { notes = JSON.parse(localStorage.getItem(NOTES)) ?? []; } catch {}
const saveNotes = () => { try { localStorage.setItem(NOTES, JSON.stringify(notes)); } catch {} };
function showNote(note) {
  const box = el("section", "");
  box.className = "dk-note";
  box.setAttribute("aria-label", "Note");
  const head = el("div", "");
  head.className = "dk-bar";
  const close = el("button", "×");
  close.type = "button";
  close.className = "dk-close";
  close.setAttribute("aria-label", "Supprimer la note");
  head.append(el("span", "Note"), close);
  const text = el("textarea", "");
  text.value = note.text;
  text.maxLength = 4000;
  text.setAttribute("aria-label", "Texte de la note");
  box.append(head, text);
  Object.assign(box.style, { left: `${note.x}px`, top: `${note.y}px` });
  if (note.w) Object.assign(box.style, { width: `${note.w}px`, height: `${note.h}px` });
  text.addEventListener("input", () => { note.text = text.value; saveNotes(); });
  close.addEventListener("click", () => {
    if (note.text.trim() && !confirm("Supprimer cette note ?")) return;
    notes = notes.filter((n) => n !== note);
    saveNotes();
    box.remove();
  });
  box.addEventListener("pointerdown", () => front(box));
  drag(head, box, (moved) => { if (moved) { note.x = box.offsetLeft; note.y = box.offsetTop; saveNotes(); } });
  new ResizeObserver(() => {
    if (!wide.matches || !box.style.width) return;
    note.w = box.offsetWidth;
    note.h = box.offsetHeight;
    saveNotes();
  }).observe(box);
  desk.append(box);
  front(box);
  return text;
}
notes.forEach(showNote);

const menu = el("ul", "");
menu.className = "dk-menu";
menu.hidden = true;
let at = [0, 0];
const ACTIONS = [
  ["Nouvelle note", () => {
    const note = { text: "", x: Math.max(0, Math.min(desk.clientWidth - 230, at[0])), y: Math.max(0, Math.min(desk.clientHeight - 190, at[1])) };
    notes.push(note);
    saveNotes();
    showNote(note).focus();
  }],
  ["Changer le fond d'écran…", () => open("fond")],
  ["Remettre le fond jaune", () => choose("")],
  ["Ranger les icônes", () => {
    saved = {};
    try { localStorage.removeItem(STORE); } catch {}
    desk.querySelectorAll(".dk-icons li").forEach((li, i) => Object.assign(li.style, { left: "12px", top: `${12 + i * 96}px` }));
  }],
  ["Changer de thème", () => document.querySelector(".dk-theme").click()],
  ["Paramètres", () => open("parametres")],
];
for (const [label, run] of ACTIONS) {
  const b = menu.appendChild(el("li", "")).appendChild(el("button", label));
  b.type = "button";
  b.addEventListener("click", () => { menu.hidden = true; run(); });
}
document.body.append(menu);
desk.addEventListener("contextmenu", (e) => {
  // Seulement sur le fond : les fenêtres, notes et icônes gardent le menu du navigateur.
  if (!e.target.matches(".dk, .dk-icons, .dk-wall")) return;
  e.preventDefault();
  const r = desk.getBoundingClientRect();
  at = [e.clientX - r.left, e.clientY - r.top];
  menu.hidden = false;
  menu.style.left = `${Math.min(e.clientX, innerWidth - menu.offsetWidth - 4)}px`;
  menu.style.top = `${Math.min(e.clientY, innerHeight - menu.offsetHeight - 4)}px`;
  menu.querySelector("button").focus();
});
document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target)) menu.hidden = true; });
menu.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.hidden = true; });
