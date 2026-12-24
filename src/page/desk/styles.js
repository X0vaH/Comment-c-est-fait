// ---------- Style du bureau : disposition, dock, tuiles et jeux d'icônes (src/styles.mjs, src/icons/) ----------
const STYLES = __STYLES__;
const ICON_SETS = __ICONS__;
let look = STYLES[0]; // style choisi (parametres/desk.js)
const dock = document.querySelector(".dk-dock");
const tiled = () => !!look.tiled && wide.matches;
// Place prise par le dock : elle est retirée des fenêtres, des icônes et des créations (--dk-left et --dk-bottom, desktop-styles.css).
const inset = (side) => parseInt(getComputedStyle(desk).getPropertyValue(`--dk-${side}`), 10) || 0;

// Dessin d'origine de chaque icône (app.mjs), pour y revenir
const ORIGINALS = new Map([...document.querySelectorAll(".dk-icons [data-icon]")].map((svg) => [svg.dataset.icon, svg.innerHTML]));
function paintIcons(set) {
  for (const svg of document.querySelectorAll("[data-icon]")) {
    const id = svg.dataset.icon, drawing = ICON_SETS[set]?.[id];
    svg.setAttribute("viewBox", drawing ? "0 0 64 64" : "0 0 48 48");
    svg.setAttribute("class", drawing ? `ic-${set}` : "");
    svg.innerHTML = drawing ?? ORIGINALS.get(id); // dessins du site seulement
  }
}

// Tuiles : le lanceur à gauche, puis les fenêtres dans l'ordre où elles ont été ouvertes.
const GAP = 10;
let order = [];
function clearTiles() {
  for (const w of wins.values()) for (const p of ["left", "top", "width", "height", "maxHeight"]) w.style[p] = "";
}
function tile() {
  order = [...order.filter((id) => !wins.get(id).hidden), ...[...wins.keys()].filter((id) => !wins.get(id).hidden && !order.includes(id))];
  for (const [id, w] of wins) w.toggleAttribute("data-active", id === active);
  if (!tiled()) return;
  const list = order.map((id) => wins.get(id)).filter((w) => !w.hasAttribute("data-min"));
  const W = desk.clientWidth - GAP, H = desk.clientHeight - GAP;
  const side = list.length ? Math.max(250, Math.round(W * 0.3)) : W - GAP;
  desk.style.setProperty("--launch", `${side}px`);
  const columns = list.length > 2 ? 2 : 1, lines = Math.ceil(list.length / columns);
  const width = (W - side - GAP * (columns + 1)) / columns;
  list.forEach((w, i) => {
    const column = Math.floor(i / lines), count = Math.min(lines, list.length - column * lines);
    const height = (H - GAP * count) / count;
    Object.assign(w.style, { left: `${side + 2 * GAP + column * (width + GAP)}px`, top: `${GAP + (i % lines) * (height + GAP)}px`, width: `${width}px`, height: `${height}px`, maxHeight: "none" });
  });
}
addEventListener("resize", tile);

// Lanceur : taper un nom, puis Entrée
const plain = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const finder = document.querySelector("#dk-find");
const found = () => [...desk.querySelectorAll(".dk-icons li:not([hidden]) button")];
function find() {
  for (const li of desk.querySelectorAll(".dk-icons li")) li.hidden = !plain(li.textContent).includes(plain(finder.value));
}
finder.addEventListener("input", find);
finder.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !found().length) return;
  const { open: id } = found()[0].dataset;
  finder.value = "";
  find();
  open(id, finder);
});

// Dock : un point sous les applis ouvertes, et l'effet de loupe de macOS
function drawDock() {
  for (const b of dock.querySelectorAll("button")) b.toggleAttribute("data-running", !wins.get(b.dataset.open).hidden);
}
dock.addEventListener("pointermove", (e) => {
  if (look.id !== "macos" || e.pointerType !== "mouse") return;
  for (const b of dock.querySelectorAll("button")) {
    const r = b.getBoundingClientRect(), d = Math.abs(e.clientX - r.left - r.width / 2);
    b.style.setProperty("--zoom", (1 + 0.5 * Math.exp(-(d * d) / 5200)).toFixed(2));
  }
});
dock.addEventListener("pointerleave", () => { for (const b of dock.querySelectorAll("button")) b.style.removeProperty("--zoom"); });

// Change de style sans recharger. Les fenêtres ouvertes le restent.
function setLook(style, icons) {
  const before = tiled();
  look = style;
  document.body.dataset.os = look.id;
  bar.dataset.style = look.id;
  startButton.querySelector("span").textContent = look.start ?? "";
  startButton.setAttribute("aria-label", look.start ?? "Menu");
  if (before && !tiled()) clearTiles();
  if (!look.tiled) { finder.value = ""; find(); }
  loadPlaces();
  paintIcons(icons || look.icons);
  drawTasks();
  for (const f of document.querySelectorAll("iframe.dk-app")) f.contentWindow?.postMessage({ ccf: true, os: look.id }, "*");
}
