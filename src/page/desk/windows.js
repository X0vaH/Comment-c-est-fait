// ---------- Bureau : icônes déplaçables et fenêtres ----------
const desk = document.querySelector(".dk");
const wins = new Map([...desk.querySelectorAll(".dk-win")].map((w) => [w.dataset.app, w]));
const wide = matchMedia("(min-width: 760px)");
// Places des icônes : une par disposition, car macOS et GNOME n'en montrent que quelques-unes, à droite
const placesKey = () => (look.only ? `ccf-icones-${look.id}` : "ccf-icones");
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
  // Une appli dans un cadre reçoit le clavier tout de suite.
  if (from) { opener = from; (w.querySelector(".dk-app") ?? w).focus(); }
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
    if (tiled() && !el.matches(".dk-note")) return; // en tuiles, rien ne se déplace sauf les notes
    const sx = e.clientX - el.offsetLeft, sy = e.clientY - el.offsetTop;
    let moved = false;
    const move = (m) => {
      if (!moved && Math.hypot(m.clientX - sx - el.offsetLeft, m.clientY - sy - el.offsetTop) < 5) return;
      moved = true;
      el.style.left = `${Math.max(inset("left"), Math.min(desk.clientWidth - 60, m.clientX - sx))}px`;
      el.style.top = `${Math.max(0, Math.min(desk.clientHeight - inset("bottom") - 40, m.clientY - sy))}px`;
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
// Icônes en colonnes, selon la hauteur du bureau. Une icône déplacée garde sa place, sans jamais sortir de l'écran.
const ROW = 96, COLUMN = 108;
const icons = [...desk.querySelectorAll(".dk-icons li")];
function placeIcons() {
  const left = inset("left"), width = desk.clientWidth, height = desk.clientHeight - inset("bottom");
  const rows = Math.max(1, Math.floor((height - 20) / ROW));
  const shown = icons.filter((li) => {
    const id = li.firstElementChild.dataset.open, off = !!look.only && !look.only.includes(id);
    li.toggleAttribute("data-docked", off); // caché sur grand écran seulement : le dock le remplace
    return !off;
  });
  shown.forEach((li, i) => {
    const column = Math.floor(i / rows) * COLUMN;
    const [x, y] = saved[li.firstElementChild.dataset.open] ?? [look.only ? width - COLUMN - 8 - column : 12 + column, 12 + (i % rows) * ROW];
    li.style.left = `${Math.max(left, Math.min(x, width - COLUMN))}px`;
    li.style.top = `${Math.max(0, Math.min(y, height - ROW))}px`;
  });
  // Les fenêtres s'ouvrent à droite des colonnes (gallery.css, creations.js).
  desk.style.setProperty("--icons", `${look.only || tiled() ? left + 24 : 42 + Math.ceil(shown.length / rows) * COLUMN}px`);
}
function loadPlaces() {
  saved = {};
  try { saved = JSON.parse(localStorage.getItem(placesKey())) ?? {}; } catch {}
  placeIcons();
}
loadPlaces();
addEventListener("resize", placeIcons);
icons.forEach((li) => {
  const button = li.firstElementChild;
  const id = button.dataset.open;
  drag(button, li, (moved) => {
    if (!moved) return;
    button.dataset.moved = "";
    setTimeout(() => delete button.dataset.moved);
    saved[id] = [li.offsetLeft, li.offsetTop];
    try { localStorage.setItem(placesKey(), JSON.stringify(saved)); } catch {}
  });
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (b && !("moved" in b.dataset)) open(b.dataset.open, b);
});
let n = 0;
for (const w of wins.values()) {
  w.hidden = true;
  w.style.setProperty("--n", n++ % 5);
  w.addEventListener("pointerdown", () => front(w));
  w.querySelector(".dk-close").addEventListener("click", () => close(w));
  w.querySelector(".dk-min").addEventListener("click", () => minimize(w));
  w.querySelector(".dk-max").addEventListener("click", () => maximize(w));
  w.querySelector(".dk-bar").addEventListener("dblclick", (e) => { if (!e.target.closest("button")) maximize(w); });
  w.addEventListener("keydown", (e) => { if (e.key === "Escape") close(w); });
  drag(w.querySelector(".dk-bar"), w);
  // L'appli peut se mettre en pause quand sa fenêtre est fermée ou réduite (_commun/app.js).
  const app = w.querySelector(".dk-app");
  if (app) new MutationObserver(() => app.contentWindow.postMessage({ ccf: true, visible: !w.hidden && !w.hasAttribute("data-min") }, "*")).observe(w, { attributes: true, attributeFilter: ["hidden", "data-min"] });
}
