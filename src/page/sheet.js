// ---------- Fiche pièce isolée, ou catégorie entière ----------
// Ajouté après live.js dans le même module : svg, car, stage, still et D viennent de là.
const view = document.querySelector(".sb-view");
const panel = document.querySelector(".sb-sheet");
const HOME = (({ x, y, width, height }) => [x, y, width, height])(svg.viewBox.baseVal);
const STORES = [["napa", "NAPA", "napacanada.com"], ["pasuper", "PA Super", "pasuper.com"], ["canadiantire", "Canadian Tire", "canadiantire.ca"]];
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
let shown = HOME.slice();
let glide = 0;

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
  const back = backButton(from ? `Retour à la catégorie ${D.systems[from][0]}` : "Retour à la voiture entière", from ? () => openCategory(from, null, id) : closeSheet);
  const head = make("header", "sb-sheet-head");
  head.append(make("p", "sb-sheet-sys", `${sysFr} · ${sysEn}`), Object.assign(make("h2", "sb-sheet-fr", p.fr), { id: "sb-sheet-title" }), make("p", "sb-sheet-en", p.en));
  const nodes = [back, head, make("p", "sb-sheet-role", p.role_fr), make("p", "sb-sheet-role-en", p.role_en)];
  if (p.specs?.length) {
    const list = make("ul", "sb-sheet-specs");
    for (const s of p.specs) list.append(make("li", null, s));
    nodes.push(make("h3", null, "Caractéristiques"), list);
  }
  nodes.push(make("h3", null, "En magasin"));
  if (!p.shops) {
    nodes.push(make("p", "sb-shop-none", p.sys === "body" ? "Pièce de carrosserie, non vendue en magasin" : "Pièce non vendue en magasin"));
  } else {
    const list = make("ul", "sb-shops");
    for (const [key, name, host] of STORES) {
      const s = p.shops[key];
      if (!s) continue;
      const row = make("li", "sb-shop");
      // Un prix sans date de relevé valide n'est pas affiché.
      const priced = Number.isFinite(s.price) && /^\d{4}-\d{2}-\d{2}$/.test(s.date ?? "");
      row.append(make("span", "sb-shop-name", name), make("span", priced ? "sb-shop-price" : "sb-shop-price sb-shop-missing", priced ? money(s.price, s.currency) : "Prix non relevé"));
      row.append(make("span", "sb-shop-product", s.product || "Prix non relevé"));
      if (priced) row.append(make("span", "sb-shop-date", `relevé le ${s.date}`));
      const href = safeUrl(s.url, host);
      if (href) {
        const link = make("a", "sb-shop-link", `${priced ? "Voir" : "Chercher"} chez ${name}`);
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
  const back = backButton("Retour à la voiture entière", closeSheet);
  const head = make("header", "sb-sheet-head");
  head.append(make("p", "sb-sheet-sys", "Catégorie · Category"), Object.assign(make("h2", "sb-sheet-fr", fr), { id: "sb-sheet-title" }), make("p", "sb-sheet-en", en));
  const nodes = [back, head];
  if (role.role_fr) nodes.push(make("p", "sb-sheet-role", role.role_fr));
  if (role.role_en) nodes.push(make("p", "sb-sheet-role-en", role.role_en));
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
  nodes.push(make("h3", null, `Pièces (${ids.length})`), list);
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

// Boîte des éléments isolés (unités du viewBox), mesurée pendant qu'ils sont affichés
function boxOf(els) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const el of els) {
    const b = el.getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  }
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

function setBox(b) {
  shown = b;
  svg.setAttribute("viewBox", b.map((v) => Math.round(v * 10) / 10).join(" "));
}

function animate(to) {
  cancelAnimationFrame(glide);
  if (still.matches) return setBox(to);
  const from = shown.slice();
  let t0 = 0;
  const step = (now) => {
    t0 ||= now;
    const t = Math.min(1, (now - t0) / 300);
    const e = 1 - (1 - t) ** 3; // ease-out
    setBox(from.map((v, i) => v + (to[i] - v) * e));
    glide = t < 1 ? requestAnimationFrame(step) : 0;
  };
  glide = requestAnimationFrame(step);
}

// Isole les éléments donnés (les autres en display:none) et ouvre le panneau ; rend la boîte mesurée avant l'isolation.
function isolate(els, tag) {
  car.removeAttribute("data-iso");
  const box = boxOf(els);
  const keep = new Set(els);
  for (const el of car.querySelectorAll(".it")) el.toggleAttribute("data-keep", keep.has(el));
  stage.tabIndex = -1; // la scène isolée sort de l'ordre de tabulation (les pièces cachées sont en display:none)
  car.setAttribute("data-iso", tag);
  hover = null;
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
  if (to) to.focus();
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
  setBox(current ? fit(boxOf(partsOf(current))) : fit(boxOf(catItems(category)), PAD_CAT));
});
for (const b of document.querySelectorAll(".sb-legend button[data-sys]")) b.addEventListener("click", () => openCategory(b.dataset.sys, b));
