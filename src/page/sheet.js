// ---------- Fiche pièce isolée, ou catégorie entière ----------
// Ajouté après live.js dans le même module : svg, car, stage, still et D viennent de là.
const view = document.querySelector(".sb-view");
const panel = document.querySelector(".sb-sheet");
const HOME = (({ x, y, width, height }) => [x, y, width, height])(svg.viewBox.baseVal);
const STORES = D.stores ?? [["canadiantire", "Canadian Tire", "canadiantire.ca"], ["pasuper", "PA Super", "pasuper.com"], ["napa", "NAPA", "napacanada.com"]];
// Seuls les liens https vers le site du magasin sont gardés.
const safeUrl = (url, host) => {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === host || u.hostname.endsWith("." + host)) ? u.href : null;
  } catch {
    return null;
  }
};
const money = (v, currency = "CAD") => new Intl.NumberFormat("fr-CA", { style: "currency", currency }).format(v);
let current = null; // pièce affichée
let category = null; // système isolé en entier (mode « catégorie ») ; reste posé pendant la fiche d'une de ses pièces
let opener = null;
const PAD_PART = 1.15;
const PAD_CAT = 1.08;
// Seul propriétaire du viewBox : home = vue de repos (voiture entière, ou boîte de la pièce/catégorie isolée),
// goal = vue visée (zoom et déplacement, zoom.js), shown = vue affichée.
let shown = HOME.slice();
let home = HOME.slice();
let goal = HOME.slice();
let glide = 0;
const ZOOM_MAX = 10;

function make(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function fill(id) {
  const p = D.parts[id];
  const [sysFr, sysEn] = D.systems[p.sys];
  const from = category;
  const back = backButton(from ? `Retour à la catégorie ${D.systems[from][0]}` : `Retour à ${D.whole}`, from ? () => openCategory(from, null, id) : closeSheet);
  const head = make("header", "sb-sheet-head");
  head.append(make("p", "sb-sheet-sys", `${sysFr} · ${sysEn}`), Object.assign(make("h2", "sb-sheet-fr", p.fr), { id: "sb-sheet-title" }), make("p", "sb-sheet-en", p.en));
  const nodes = [back, head, hideButton(id), make("p", "sb-sheet-role", p.role_fr)];
  if (p.specs?.length) {
    const list = make("ul", "sb-sheet-specs");
    for (const s of p.specs) list.append(make("li", null, s));
    nodes.push(make("h3", null, "Caractéristiques"), list);
  }
  const shopping = D.store || !!D.stores; // véhicules, ou création qui donne ses magasins
  if (shopping) nodes.push(make("h3", null, "En magasin"));
  if (!shopping) {
    // rien à acheter
  } else if (!p.shops && D.stores) {
    nodes.push(make("p", "sb-shop-none", p.included ?? "Aucun magasin répertorié pour cette pièce"));
  } else if (!p.shops) {
    nodes.push(make("p", "sb-shop-none", p.sys === "body" ? "Pièce de structure, non vendue en magasin" : "Aucun magasin répertorié pour cette pièce"));
  } else {
    const list = make("ul", "sb-shops");
    for (const [key, name, host] of STORES) {
      const s = p.shops[key];
      if (!s) continue;
      const row = make("li", "sb-shop");
      // Un prix sans date de relevé valide n'est pas affiché.
      const priced = Number.isFinite(s.price) && /^\d{4}-\d{2}-\d{2}$/.test(s.date ?? "");
      row.append(make("span", "sb-shop-name", name), make("span", priced ? "sb-shop-price" : "sb-shop-price sb-shop-missing", priced ? money(s.price, s.currency) : D.stores ? "indisponible" : "Prix non relevé"));
      row.append(make("span", "sb-shop-product", s.product || "Prix non relevé"));
      if (priced) row.append(make("span", "sb-shop-date", `relevé le ${s.date}`));
      if (s.note) row.append(make("span", "sb-shop-note", s.note));
      const href = safeUrl(s.url, host);
      if (href) {
        const link = make("a", "sb-shop-link", priced ? `Voir chez ${name}` : key === "napa" ? "Ouvrir NAPA" : `Chercher chez ${name}`);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener";
        row.append(link);
      }
      list.append(row);
    }
    nodes.push(list);
  }
  panel.replaceChildren(...nodes);
  return back;
}

function backButton(label, action) {
  const back = make("button", "sb-sheet-back", "← Retour");
  back.type = "button";
  back.setAttribute("aria-label", label);
  back.addEventListener("click", action);
  return back;
}

// Panneau « catégorie » : nom du système, son rôle dans cette voiture, ses pièces (chaque bouton ouvre la fiche).
function fillCategory(sys, ids) {
  const [fr, en] = D.systems[sys];
  const role = D.roles[sys] ?? {};
  const back = backButton(`Retour à ${D.whole}`, closeSheet);
  const head = make("header", "sb-sheet-head");
  head.append(make("p", "sb-sheet-sys", "Catégorie · Category"), Object.assign(make("h2", "sb-sheet-fr", fr), { id: "sb-sheet-title" }), make("p", "sb-sheet-en", en));
  const nodes = [back, head];
  if (role.role_fr) nodes.push(make("p", "sb-sheet-role", role.role_fr));
  const list = make("ul", "sb-sheet-parts");
  for (const id of ids) {
    const b = make("button", "sb-sheet-part");
    b.type = "button";
    b.dataset.sheetPart = id;
    b.append(make("span", "sb-fr", D.parts[id].fr), make("span", "sb-en", D.parts[id].en));
    b.addEventListener("click", () => openSheet(id));
    const li = make("li");
    li.append(b);
    list.append(li);
  }
  nodes.push(make("h3", null, `${D.store ? "Pièces" : "Éléments"} (${ids.length})`), list);
  panel.replaceChildren(...nodes);
  return back;
}

// Éléments isolés : pour une pièce en plusieurs exemplaires, seulement l'instance la plus proche (data-one, posé au build).
function partsOf(id) {
  const all = [...car.querySelectorAll(`.it[data-p="${id}"]`)];
  const one = all.filter((el) => el.hasAttribute("data-one"));
  return one.length ? one : all;
}

// Tous les éléments, toutes instances, des pièces d'un système
const idsOf = (sys) => Object.keys(D.parts).filter((id) => D.parts[id].sys === sys);
const catItems = (sys) => [...car.querySelectorAll(".it")].filter((el) => D.parts[el.dataset.p]?.sys === sys);

// Boîte des éléments donnés (unités du viewBox), mesurée pendant qu'ils sont affichés
function boxOf(els) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  // Une pièce mobile est mesurée sur tout un tour de roue : elle ne sort pas de sa fiche.
  const turns = motion && els.some((el) => el.querySelector("[data-move]")) ? 12 : 0;
  for (let i = 0; i <= turns; i++) for (const el of els) {
    if (turns && el === els[0]) pose(i * (D.motion.probe ?? TAU / 12));
    const b = el.getBBox();
    // getBBox ignore les transformations des groupes parents (planches décalées) : on ramène les coins dans le viewBox.
    const m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
    for (const [px, py] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
      const x = m.a * px + m.c * py + m.e, y = m.b * px + m.d * py + m.f;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  if (turns) pose(wheel, free);
  return x0 < x1 ? [x0, y0, x1 - x0, y1 - y0] : HOME;
}

// viewBox de même proportion que l'original (la hauteur du SVG ne bouge pas), pièce + 15 % (catégorie + 8 %) centrée
// dans la partie libre à gauche du panneau quand il recouvre la figure.
function fit([x, y, w, h], pad = PAD_PART) {
  const s = svg.getBoundingClientRect();
  const over = getComputedStyle(panel).position === "absolute";
  const free = over ? Math.max(120, panel.getBoundingClientRect().left - s.left - 12) : s.width;
  const k = s.width / free;
  const bw = w * pad, bh = h * pad;
  const vw = Math.max(bw * k, (bh * HOME[2]) / HOME[3]);
  const vh = (vw * HOME[3]) / HOME[2];
  return [x + w / 2 - vw / (2 * k), y + h / 2 - vh / 2, vw, vh];
}

const refit = () => (current ? fit(boxOf(partsOf(current))) : category ? fit(boxOf(catItems(category)), PAD_CAT) : HOME);

function setBox(b) {
  shown = b;
  svg.setAttribute("viewBox", b.map((v) => Math.round(v * 10) / 10).join(" "));
  // Hors de la vue d'ensemble, ce qui dépasse du cadre est coupé (le SVG du kit est en overflow:visible).
  stage.toggleAttribute("data-clip", b.some((v, i) => Math.abs(v - HOME[i]) > 0.05));
}

// Nouvelle vue de repos : le zoom repart de là.
function rest(to) {
  home = to.slice();
  goal = to.slice();
  stage.removeAttribute("data-zoomed");
}

// Garde la vue dans la vue de repos : largeur entre home/10 et home, boîte contenue dans home.
function clampBox([x, y, w]) {
  const nw = Math.min(home[2], Math.max(home[2] / ZOOM_MAX, w));
  const nh = (nw * home[3]) / home[2];
  const nx = Math.min(home[0] + home[2] - nw, Math.max(home[0], x));
  const ny = Math.min(home[1] + home[3] - nh, Math.max(home[1], y));
  return [nx, ny, nw, nh];
}

// Point d'écran → coordonnées du viewBox b (preserveAspectRatio xMidYMid meet)
function toView(cx, cy, b = goal) {
  const r = svg.getBoundingClientRect();
  const s = Math.min(r.width / b[2], r.height / b[3]);
  return [b[0] + (cx - r.left - (r.width - b[2] * s) / 2) / s, b[1] + (cy - r.top - (r.height - b[3] * s) / 2) / s];
}
const pxPerUnit = (b = goal) => { const r = svg.getBoundingClientRect(); return Math.min(r.width / b[2], r.height / b[3]); };

// Vise b (borné) : lissé vers la cible, ou tout de suite (glisser, pincer, mouvement réduit).
function aim(b, smooth = true) {
  goal = clampBox(b);
  stage.toggleAttribute("data-zoomed", goal[2] < home[2] * 0.999);
  cancelAnimationFrame(glide);
  glide = 0;
  if (!smooth || still.matches) return setBox(goal);
  let last = 0;
  const step = (now) => {
    const dt = last ? Math.min(now - last, 100) : 16;
    last = now;
    const a = 1 - Math.exp(-dt / 60);
    const next = shown.map((v, i) => v + (goal[i] - v) * a);
    const done = next.every((v, i) => Math.abs(goal[i] - v) < goal[2] / 2000);
    setBox(done ? goal.slice() : next);
    glide = done ? 0 : requestAnimationFrame(step);
  };
  glide = requestAnimationFrame(step);
}

// Zoom de facteur f (> 1 : avant) autour du point v du viewBox, qui reste sous le pointeur.
function zoomAt(f, v, smooth = true) {
  const w = Math.min(home[2], Math.max(home[2] / ZOOM_MAX, goal[2] / f));
  const r = w / goal[2];
  aim([v[0] - (v[0] - goal[0]) * r, v[1] - (v[1] - goal[1]) * r, w], smooth);
}
const centre = () => [goal[0] + goal[2] / 2, goal[1] + goal[3] / 2];
const zoomReset = () => aim(home);

function animate(to, ms = 300) {
  rest(to);
  cancelAnimationFrame(glide);
  if (still.matches) return setBox(to);
  const from = shown.slice();
  let t0 = 0;
  const step = (now) => {
    t0 ||= now;
    const t = Math.min(1, (now - t0) / ms);
    const e = 1 - (1 - t) ** 3; // ease-out
    setBox(from.map((v, i) => v + (to[i] - v) * e));
    glide = t < 1 ? requestAnimationFrame(step) : 0;
  };
  glide = requestAnimationFrame(step);
}

// Isole les éléments donnés (les autres en display:none) et ouvre le panneau ; rend leur boîte.
function isolate(els, tag) {
  const keep = new Set(els);
  for (const el of car.querySelectorAll(".it")) el.toggleAttribute("data-keep", keep.has(el));
  stage.tabIndex = -1; // la scène isolée sort de l'ordre de tabulation (les pièces cachées sont en display:none)
  car.setAttribute("data-iso", tag);
  const box = boxOf(els); // après data-iso : une pièce masquée est affichée dans sa fiche
  select(null); // un survol resté sur une pièce maintenant cachée
  panel.hidden = false;
  view.setAttribute("data-open", "");
  return box;
}

function reveal() {
  const r = view.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight * 0.5) view.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
}

// from : bouton de légende d'origine (le focus y revient à la fermeture). Sans from, depuis la voiture ou la liste d'une catégorie.
function openSheet(id, from) {
  if (!D.parts[id]) return;
  closeDrawer();
  if (from) { opener = from; category = null; }
  else if (!current && !category) opener = null;
  if (category && D.parts[id].sys !== category) category = null;
  current = id;
  const box = isolate(partsOf(id), id);
  const back = fill(id);
  animate(fit(box));
  back.focus({ preventScroll: true });
  if (from) reveal();
}

// Catégorie : toutes les pièces du système, toutes instances. focusPart : bouton de la liste à focaliser (retour d'une fiche).
function openCategory(sys, from, focusPart) {
  const ids = idsOf(sys);
  if (!ids.length) return;
  closeDrawer();
  if (from) opener = from;
  else if (!current && !category) opener = null;
  category = sys;
  current = null;
  const box = isolate(catItems(sys), `cat:${sys}`);
  const back = fillCategory(sys, ids);
  animate(fit(box, PAD_CAT));
  (panel.querySelector(`[data-sheet-part="${focusPart}"]`) ?? back).focus({ preventScroll: true });
  if (from) reveal();
}

function closeSheet() {
  if (!current && !category) return;
  current = null;
  category = null;
  car.removeAttribute("data-iso");
  for (const el of car.querySelectorAll(".it[data-keep]")) el.removeAttribute("data-keep");
  panel.hidden = true;
  panel.replaceChildren();
  view.removeAttribute("data-open");
  stage.tabIndex = 0;
  animate(HOME);
  const to = opener;
  opener = null;
  if (to?.getClientRects().length) to.focus();
  // Bouton d'origine dans le tiroir refermé : le focus va au bouton « Pièces ».
  else if (to && drawerButton.getClientRects().length) drawerButton.focus({ preventScroll: true });
  else stage.focus({ preventScroll: true });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (current || category)) {
    e.preventDefault();
    closeSheet();
  }
});
addEventListener("resize", () => {
  if (!current && !category) return;
  cancelAnimationFrame(glide);
  const to = refit();
  rest(to);
  setBox(to);
});
for (const b of document.querySelectorAll(".sb-legend button[data-sys]")) b.addEventListener("click", () => openCategory(b.dataset.sys, b));

// Fenêtre « Anatomie » du bureau : la voiture remplit tout le cadre (sans bandes), à chaque changement de taille.
if (document.body.dataset.frames === "wide") {
  const fitWindow = () => {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height || current || category) return;
    const [x, y, w, h] = boxOf([car]);
    const ratio = r.width / r.height;
    const vw = Math.max(w * 1.06, h * 1.06 * ratio);
    const vh = vw / ratio;
    HOME.splice(0, 4, x + w / 2 - vw / 2, y + h / 2 - vh / 2, vw, vh);
    if (!stage.hasAttribute("data-zoomed")) { rest(HOME.slice()); setBox(HOME.slice()); }
  };
  new ResizeObserver(fitWindow).observe(svg);
}
