// ---------- Fiche pièce isolée ----------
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
let current = null;
let opener = null;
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
  const back = make("button", "sb-sheet-back", "← Retour");
  back.type = "button";
  back.setAttribute("aria-label", "Retour à la voiture entière");
  back.addEventListener("click", closeSheet);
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

// Éléments isolés : pour une pièce en plusieurs exemplaires, seulement l'instance la plus proche (data-one, posé au build).
function partsOf(id) {
  const all = [...car.querySelectorAll(`.it[data-p="${id}"]`)];
  const one = all.filter((el) => el.hasAttribute("data-one"));
  return one.length ? one : all;
}

// Boîte des éléments isolés (unités du viewBox), mesurée pendant qu'ils sont affichés
function boxOf(id) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const el of partsOf(id)) {
    const b = el.getBBox();
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
  }
  return x0 < x1 ? [x0, y0, x1 - x0, y1 - y0] : HOME;
}

// viewBox de même proportion que l'original (la hauteur du SVG ne bouge pas), pièce + 15 % centrée dans la partie libre
// à gauche du panneau quand il recouvre la figure.
function fit([x, y, w, h]) {
  const s = svg.getBoundingClientRect();
  const over = getComputedStyle(panel).position === "absolute";
  const free = over ? Math.max(120, panel.getBoundingClientRect().left - s.left - 12) : s.width;
  const k = s.width / free;
  const bw = w * 1.15, bh = h * 1.15;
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

function openSheet(id, from) {
  if (!D.parts[id]) return;
  if (from || !current) opener = from ?? null;
  current = id;
  car.removeAttribute("data-iso");
  const box = boxOf(id);
  const keep = new Set(partsOf(id));
  for (const el of car.querySelectorAll(".it")) el.toggleAttribute("data-keep", keep.has(el));
  stage.tabIndex = -1; // la scène isolée sort de l'ordre de tabulation (les pièces cachées sont en display:none)
  car.setAttribute("data-iso", id);
  hover = null;
  select(null); // un survol resté sur une pièce maintenant cachée
  const back = fill(id);
  panel.hidden = false;
  view.setAttribute("data-open", "");
  animate(fit(box));
  back.focus({ preventScroll: true });
  const r = view.getBoundingClientRect();
  if (from && (r.top < 0 || r.top > innerHeight * 0.5)) view.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
}

function closeSheet() {
  if (!current) return;
  current = null;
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
  if (e.key === "Escape" && current) {
    e.preventDefault();
    closeSheet();
  }
});
addEventListener("resize", () => {
  if (!current) return;
  cancelAnimationFrame(glide);
  setBox(fit(boxOf(current)));
});
