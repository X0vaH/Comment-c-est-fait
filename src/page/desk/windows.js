// ---------- Bureau : icônes déplaçables et fenêtres ----------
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
// Icônes en colonnes, selon la hauteur du bureau. Une icône déplacée garde sa place, sans jamais sortir de l'écran.
const ROW = 96, COLUMN = 108;
const icons = [...desk.querySelectorAll(".dk-icons li")];
function placeIcons() {
  const rows = Math.max(1, Math.floor((desk.clientHeight - 20) / ROW));
  icons.forEach((li, i) => {
    const [x, y] = saved[li.firstElementChild.dataset.open] ?? [12 + Math.floor(i / rows) * COLUMN, 12 + (i % rows) * ROW];
    li.style.left = `${Math.max(0, Math.min(x, desk.clientWidth - COLUMN))}px`;
    li.style.top = `${Math.max(0, Math.min(y, desk.clientHeight - ROW))}px`;
  });
  // Les fenêtres s'ouvrent à droite des colonnes (gallery.css, creations.js).
  desk.style.setProperty("--icons", `${42 + Math.ceil(icons.length / rows) * COLUMN}px`);
}
placeIcons();
addEventListener("resize", placeIcons);
icons.forEach((li) => {
  const button = li.firstElementChild;
  const id = button.dataset.open;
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
