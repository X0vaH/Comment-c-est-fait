// Mes créations : une figure isométrique par création (creations/<slug>/), pièces nommées en français et en anglais, plus la galerie.
// node build.mjs [--light] [--audit] [--vehicle <slug>]
//   sans --vehicle : chaque véhicule « publié » de creations/creations.json, puis la galerie (docs/index.html clair, docs/dark.html sombre)
//   --vehicle <slug> : ce véhicule seulement, quel que soit son statut
//   page d'un véhicule : docs/<slug>/index.html (clair, --light) ou docs/<slug>/dark.html (sombre)
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as A from "./kit/audit.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";
import { makeCtx } from "./src/ctx.mjs";
import { buildGallery } from "./src/gallery.mjs";
import { footerHtml, navHtml } from "./src/nav.mjs";
import { drawPlan } from "./src/plan.mjs";
import { CAR_COLORS, solidOf } from "./src/solids.mjs";
import { nivSection } from "./src/niv-section.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const THEME = process.argv.includes("--light") ? "light" : "dark";
const VEHICLES = JSON.parse(readFileSync(join(HERE, "creations/creations.json"), "utf8"));
const at = process.argv.indexOf("--vehicle");
const only = at >= 0 ? process.argv[at + 1] : null;
if (at >= 0 && !VEHICLES.some((v) => v.slug === only)) {
  console.error(`véhicule inconnu : ${only ?? "(aucun)"} ; creations/creations.json contient ${VEHICLES.map((v) => v.slug).join(", ")}`);
  process.exit(1);
}
for (const vehicle of only ? VEHICLES.filter((v) => v.slug === only) : VEHICLES.filter((v) => v.statut === "publié")) await buildVehicle(vehicle);
if (!only) console.log("wrote", buildGallery({ root: HERE, vehicles: VEHICLES, theme: THEME }));

// Figure isométrique (véhicules) : kit, ordre de peinture mesuré et audit.
function drawIso(dir, model, systems) {
  const { FIGURE } = model;
  const ctx = makeCtx({ theme: THEME, dir, model });
  const { W, H, P, R, Ln, used, SYSTEMS, SYSINFO, PARTS, SHEETS, PISTONS, SPIN } = ctx;
  // L'ordre d'appel (GEOMETRY, model.mjs) fixe les noms (R.nameFor) et l'ordre des éléments : ne pas le changer.
  for (const system of systems) system.build(ctx);

  // ---------- Ordre de peinture mesuré, puis rendu ----------
  console.time("settle");
  A.settle(R, P);
  console.timeEnd("settle");
  R.items.sort((a, b) => a.key - b.key);
  // ---------- Centre d'un élément (instances) ----------
  const mean = (pts) => pts.reduce((a, p) => a.map((v, i) => v + p[i] / pts.length), [0, 0, 0]);
  const at3 = (s) => {
    if (s.o) return s.o;
    if (s.points) return mean(s.points);
    const flat = s.poly[0].length === 3;
    const c = mean(s.poly.map((p) => (flat ? p : [p[0], p[1], 0])));
    if (flat) return c;
    const h = ((s.s0 ?? 0) + (s.s1 ?? 0)) / 2;
    return [0, 1, 2].map((i) => s.F.o[i] + s.F.u[i] * c[0] + s.F.v[i] * c[1] + s.F.a[i] * h);
  };

  const one = nearestInstance(R.items);
  const groups = R.items.map((item) => `<g class="it" data-p="${item.piece}" data-n="${item.name}"${one.has(item) ? " data-one" : ""}${item.tag ? " " + item.tag : ""}>${item.svg}</g>`);

  // ---------- Fiche : une seule instance des pièces en plusieurs exemplaires ----------
  // Une pièce a plusieurs instances quand ses éléments sont tous hors de l'axe et que chaque élément du côté le moins
  // garni a son reflet en y de l'autre côté (à 8 unités près), puis, d'un même côté, se répartissent sur les deux essieux. La fiche isole l'instance la plus proche de
  // l'observateur (plus grande clé de peinture : avant gauche). Plancher, banquette, durites, tablier et traverse de planche de bord restent entiers.
  function nearestInstance(items) {
    const WHOLE = new Set(["floor", "bench", "hose", "firewall", "beam"]);
    const { FA, RA } = ctx;
    const byPart = new Map();
    for (const item of items) {
      if (!byPart.has(item.piece)) byPart.set(item.piece, []);
      byPart.get(item.piece).push({ item, p: mean(item.shapes.map(at3)) });
    }
    const best = (groups) => groups.reduce((a, b) => (Math.max(...b.map((e) => e.item.key)) > Math.max(...a.map((e) => e.item.key)) ? b : a));
    const out = new Set();
    for (const [id, list] of byPart) {
      if (list.length < 2 || WHOLE.has(id)) continue;
      let pick = list;
      const left = list.filter((e) => e.p[1] > 8), right = list.filter((e) => e.p[1] < -8);
      const [few, many] = left.length <= right.length ? [left, right] : [right, left];
      const mirror = few.length && left.length + right.length === list.length && few.every((a) => many.some((b) => Math.abs(a.p[0] - b.p[0]) < 8 && Math.abs(a.p[1] + b.p[1]) < 8));
      if (mirror) pick = best([left, right]);
      const front = pick.filter((e) => Math.abs(e.p[0] - FA) < 25), rear = pick.filter((e) => Math.abs(e.p[0] - RA) < 25);
      if (front.length && rear.length && front.length + rear.length === pick.length) pick = best([front, rear]);
      if (pick.length < list.length) for (const e of pick) out.add(e.item);
    }
    return out;
  }

  const footprint = FIGURE.footprint;
  const halo = `<path class="iso-halo" d="${k.haloOf(footprint, -2, 2, P)}"/>`;
  const ground = Ln(k.planOutline(footprint, 0, P, 10), { tone: "faint" });

  const LABEL = FIGURE.label;
  const svg = k.figureSvg({ width: W, height: H, label: LABEL, body: [halo, ground, `<g class="car">${groups.join("")}</g>`] });
  return { svg, SYSTEMS, SYSINFO, PARTS, SHEETS, used, PISTONS, SPIN, audit: { R, P },
    // Un pneu est enregistré en deux moitiés de la même forme : une seule suffit en 3D.
    solids: R.items.flatMap((item) => (item.name.startsWith("tire.back") ? [] : item.shapes.map((s) => [item.piece, solidOf(s)]).filter(([, s]) => s))),
    colors: Object.fromEntries(Object.entries(PARTS).map(([id, p]) => [id, CAR_COLORS[p[2]]])),
  };
}

async function buildVehicle(vehicle) {
  const dir = join(HERE, "creations", vehicle.slug);
  const url = (path) => pathToFileURL(join(dir, path)).href;
  const model = await import(url("model.mjs"));
  const { ENGINE = {}, DRIVE = {}, TIRE, pinOf, drive, GEOMETRY, FIGURE } = model;
  const modules = await Promise.all(GEOMETRY.map((name) => import(url(`geometry/${name}.mjs`))));
  const isCar = (vehicle.type ?? "vehicule") === "vehicule";
  const { svg, SYSTEMS, SYSINFO, PARTS, SHEETS, used, PISTONS = [], SPIN = 0, audit, solids, colors, aside: sideIds = [] } = isCar ? drawIso(dir, model, modules) : drawPlan({ dir, model, modules });
  const LABEL = FIGURE.label;
  const noun = isCar ? "pièce" : "élément";

  // Bouton œil : masque une pièce ou un système (aria-pressed = masqué).
  const eye = (attr, name) => `<button type="button" class="sb-eye" ${attr} aria-pressed="false" aria-label="Masquer ${name.replace(/"/g, "&quot;")}" title="Masquer ou afficher"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z"/><circle cx="8" cy="8" r="2"/><path class="sb-slash" d="M3 14 13 2"/></svg></button>`;

  // Panneau latéral : toutes les pièces dessinées, groupées par système (listes repliées au chargement), en français et en anglais
  const legend = Object.entries(SYSTEMS)
    .map(([sys, [fr, en]]) => {
      const list = Object.entries(PARTS).filter(([id, p]) => p[2] === sys && used.has(id));
      if (!list.length) return "";
      return `<section class="sb-sys"><div class="sb-row sb-head"><h3><button type="button" class="sb-cat" data-sys="${sys}" title="Isoler toute la catégorie">${fr} <span>${en}</span></button></h3><button type="button" class="sb-fold" data-fold="${sys}" aria-expanded="false" aria-controls="sb-list-${sys}" aria-label="Pièces du système ${fr.replace(/"/g, "&quot;")} (${list.length})"><span>${list.length}</span></button>${eye(`data-hide-sys="${sys}"`, `le système ${fr}`)}</div><ol id="sb-list-${sys}" hidden>${list.map(([id, p]) => `<li class="sb-row"><button type="button" data-part="${id}"><span class="sb-fr">${p[0]}</span><span class="sb-en">${p[1]}</span></button>${eye(`data-hide="${id}"`, p[0])}</li>`).join("")}</ol></section>`;
    })
    .join("");

  const DATA = {
    P: audit?.P ?? null,
    whole: FIGURE.whole ?? "la voiture entière",
    store: isCar,
    solids,
    colors,
    aside: sideIds,
    systems: SYSTEMS,
    roles: Object.fromEntries(Object.entries(SYSINFO).map(([key, s]) => [key, { role_fr: s.role_fr }])),
    // Fiches des pièces dessinées, avec le nom de produit ; la devise n'est gardée que si elle n'est pas le dollar canadien.
    parts: Object.fromEntries(
      Object.keys(PARTS)
        .filter((id) => used.has(id))
        .map((id) => {
          const { fr, en, sys, role_fr, specs, shops } = SHEETS[id];
          const shop = (s) => ({ price: s.price, date: s.date, url: s.url, product: s.product, ...(s.currency && s.currency !== "CAD" ? { currency: s.currency } : {}) });
          return [id, { fr, en, sys, role_fr, specs, shops: shops ? Object.fromEntries(Object.entries(shops).map(([k, v]) => [k, shop(v)])) : null }];
        }),
    ),
    pistons: PISTONS,
    engine: ENGINE,
    drive: DRIVE,
    tire: TIRE,
    spin: SPIN,
  };

  const CSS = readFileSync(join(HERE, "src/page/nav.css"), "utf8") + readFileSync(join(HERE, "src/page/page.css"), "utf8") + (isCar ? "" : readFileSync(join(HERE, "src/page/body.css"), "utf8"));
  const LIVE = (readFileSync(join(HERE, "src/page/live.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/sheet.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/zoom.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/visibility.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/panel.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/search.js"), "utf8") + "\n" + readFileSync(join(HERE, "src/page/view3d.js"), "utf8")).replace("__DATA__", () => JSON.stringify(DATA).replace(/</g, "\\u003c")).replace("__PIN__", () => pinOf?.toString() ?? "null").replace("__DRIVE__", () => drive?.toString() ?? "null");
  const theme = THEME === "light" ? "index.html" : "dark.html";
  const niv = isCar ? nivSection(Object.fromEntries(VEHICLES.filter((v) => v.statut === "publié").map((v) => [v.slug, `../${v.slug}/${theme}`]))) : { html: "", css: "", script: "" };
  const corners = `<div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="title">${FIGURE.corner}</span><span class="iso-plate-corner" data-corner="hint">${isCar ? "Cliquez une pièce · ←/→ accélérateur" : "Cliquez un élément pour sa fiche"}</span>${drive ? `<span class="iso-plate-corner" data-corner="readout" data-readout>750 tr/min · 0 km/h</span>` : ""}</div>`;
  const slider = drive ? `<label class="sb-throttle"><span>Accélérateur</span><input type="range" min="0" max="100" value="0" data-throttle aria-label="Accélérateur"></label>` : "";
  const controls = `<div class="sb-controls">${slider}<div class="sb-part" data-name aria-live="polite"><span class="sb-part-fr">${isCar ? "Survolez une pièce" : "Survolez un élément"}</span><span class="sb-part-en">Hover a part</span></div></div>`;
  const zoom = `<div class="sb-zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="in" aria-label="Zoom avant">+</button><button type="button" data-zoom="out" aria-label="Zoom arrière">−</button><button type="button" data-zoom="reset" aria-label="Réinitialiser le zoom">⟲</button></div>`;
  const views = [["iso", "3/4"], ["front", "Devant"], ["back", "Derrière"], ["left", "Gauche"], ["right", "Droite"], ["top", "Dessus"]];
  const view3d = `<div class="sb-3d"><button type="button" data-3d aria-pressed="false">Vue 3D</button><span class="sb-views" role="group" aria-label="Angle de vue" hidden>${views.map(([k, t]) => `<button type="button" data-view="${k}">${t}</button>`).join("")}</span></div>`;
  const stage = `<div class="sb-view"><div class="sb-stage" tabindex="0" aria-label="${LABEL}">${svg}</div>${zoom}<aside class="sb-sheet" role="dialog" aria-labelledby="sb-sheet-title" hidden></aside></div>`;
  const drawer = `<button type="button" class="sb-drawer" aria-expanded="false" aria-controls="sb-panel">${isCar ? "Pièces" : "Éléments"}</button>`;
  const aside = `<aside class="sb-legend" id="sb-panel" aria-label="Liste des pièces"><button type="button" class="sb-drawer-close">Fermer</button><input type="search" class="sb-search" placeholder="Chercher ${isCar ? "une" : "un"} ${noun}  /" aria-label="Chercher ${isCar ? "une" : "un"} ${noun}" autocomplete="off" spellcheck="false"><p class="sb-search-none" role="status"></p>${legend}</aside><div class="sb-backdrop"></div>`;
  const body = `${navHtml({ theme: THEME, figure: true })}<figure class="iso-figure sb" id="anatomie"><div class="sb-work">${drawer}${aside}<div class="iso-plate">${corners}${view3d}${stage}${controls}</div></div></figure>${niv.html}${isCar ? footerHtml() : ""}`;
  const page = k.pageHtml({ title: FIGURE.title, theme: THEME, body: `<style>${CSS}${niv.css}</style>${body}`, script: kitScript() + LIVE + niv.script, width: 1440 }).replace('<html lang="en">', '<html lang="fr-CA">');
  const name = `docs/${vehicle.slug}/${THEME === "light" ? "index" : "dark"}.html`;
  mkdirSync(join(HERE, "docs", vehicle.slug), { recursive: true });
  writeFileSync(join(HERE, name), page);
  console.log("wrote", name, `${(page.length / 1024).toFixed(0)} KB`, `${used.size} pièces nommées`);
  if (audit) A.auditOrExit(audit.R, audit.P);
}
