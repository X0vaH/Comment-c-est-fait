// Mes créations : une figure isométrique par création (creations/<slug>/), pièces nommées en français et en anglais, plus la galerie.
// node build.mjs [--light] [--audit] [--creation <slug>]
//   sans --creation : chaque création « publié » de creations/creations.json, puis la galerie (docs/index.html clair, docs/dark.html sombre)
//   --creation <slug> : cette création seulement, quel que soit son statut
//   page d'une création : docs/<slug>/index.html (clair, --light) ou docs/<slug>/dark.html (sombre)
import { existsSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as A from "./kit/audit.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";
import { validateAll } from "./scripts/validate-creations.mjs";
import { buildAppPages } from "./src/app-pages.mjs";
import { drawIso } from "./src/draw-iso.mjs";
import { buildGallery } from "./src/gallery.mjs";
import { legendHtml } from "./src/legend.mjs";
import { footerHtml, navHtml } from "./src/nav.mjs";
import { pageCss, pageScript } from "./src/page-assets.mjs";
import { withCsp } from "./src/csp.mjs";
import { withShare } from "./src/share.mjs";
import { drawPlan } from "./src/plan.mjs";
import { nivSection } from "./src/niv-section.mjs";
import { flowBar, shopSection } from "./src/shop-section.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
// Services appelés par src/page/niv.js
const NIV_HOSTS = ["https://vpic.nhtsa.dot.gov", "https://api.nhtsa.gov", "https://www.fueleconomy.gov"];
const THEME = process.argv.includes("--light") ? "light" : "dark";
const at = process.argv.indexOf("--creation");
const only = at >= 0 ? (process.argv[at + 1] ?? "") : null;

// Un champ mal écrit s'arrête ici, avec le nom du fichier, et non au milieu du dessin.
const { list: CREATIONS, errors } = await validateAll(only || null, HERE);
if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
if (at >= 0 && !only) {
  console.error("--creation demande un slug");
  process.exit(1);
}

for (const creation of only ? CREATIONS.filter((v) => v.slug === only) : CREATIONS.filter((v) => v.statut === "publié")) await buildCreation(creation);
if (!only) {
  for (const name of buildAppPages({ root: HERE, theme: THEME })) console.log("wrote", name);
  console.log("wrote", buildGallery({ root: HERE, creations: CREATIONS, theme: THEME }));
}

// Données de la page : tout ce que le navigateur lit dans `D` (src/page/live.js).
function pageData({ model, isCar, drawn }) {
  const { ENGINE = {}, DRIVE = {}, TIRE, FIGURE, STORES } = model;
  const { SYSTEMS, SYSINFO, PARTS, SHEETS, used, PISTONS = [], SPIN = 0, MOVERS = {}, audit } = drawn;
  return {
    P: audit?.P ?? null,
    whole: FIGURE.whole ?? (isCar ? "la voiture entière" : "le modèle entier"),
    store: isCar,
    stores: STORES,
    systems: SYSTEMS,
    roles: Object.fromEntries(Object.entries(SYSINFO).map(([key, s]) => [key, { role_fr: s.role_fr }])),
    // Fiches des pièces dessinées, avec le nom de produit ; la devise n'est gardée que si elle n'est pas le dollar canadien.
    parts: Object.fromEntries(
      Object.keys(PARTS)
        .filter((id) => used.has(id))
        .map((id) => {
          const { fr, en, sys, role_fr, specs, shops, included } = SHEETS[id];
          const shop = (s) => ({ price: s.price, date: s.date, url: s.url, product: s.product, note: s.note, ...(s.currency && s.currency !== "CAD" ? { currency: s.currency } : {}) });
          return [id, { fr, en, sys, role_fr, specs, included, shops: shops ? Object.fromEntries(Object.entries(shops).map(([k, v]) => [k, shop(v)])) : null }];
        }),
    ),
    pistons: PISTONS,
    engine: ENGINE,
    drive: DRIVE,
    tire: TIRE,
    spin: SPIN,
    motion: model.MOTION,
    movers: MOVERS,
  };
}

// Corps de la page : plaque de la figure (coins, scène, zoom, commandes), panneau des pièces, boutiques et NIV.
function pageBody({ model, isCar, drawn, niv }) {
  const { FIGURE, STORES, BUY, FLOWS, drive, THROTTLE = "Accélérateur" } = model;
  const noun = isCar ? "pièce" : "élément";
  const corners = `<div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="title">${FIGURE.corner}</span><span class="iso-plate-corner" data-corner="hint">${isCar ? "Cliquez une pièce · ←/→ accélérateur" : "Cliquez un élément pour sa fiche"}</span>${drive ? `<span class="iso-plate-corner" data-corner="readout" data-readout>${isCar ? "750 tr/min · 0 km/h" : "0 km/h"}</span>` : ""}</div>`;
  const slider = drive ? `<label class="sb-throttle"><span>${THROTTLE}</span><input type="range" min="0" max="100" value="0" data-throttle aria-label="${THROTTLE}"></label>` : "";
  const controls = `<div class="sb-controls">${slider}<div class="sb-part" data-name aria-live="polite"><span class="sb-part-fr">${isCar ? "Survolez une pièce" : "Survolez un élément"}</span><span class="sb-part-en">Hover a part</span></div></div>`;
  const zoom = `<div class="sb-zoom" role="group" aria-label="Zoom"><button type="button" data-zoom="in" aria-label="Zoom avant">+</button><button type="button" data-zoom="out" aria-label="Zoom arrière">−</button><button type="button" data-zoom="reset" aria-label="Réinitialiser le zoom">⟲</button></div>`;
  const stage = `<div class="sb-view"><div class="sb-stage" tabindex="0" aria-label="${FIGURE.label}">${drawn.svg}</div>${zoom}<aside class="sb-sheet" role="dialog" aria-labelledby="sb-sheet-title" hidden></aside></div>`;
  const drawer = `<button type="button" class="sb-drawer" aria-expanded="false" aria-controls="sb-panel">${isCar ? "Pièces" : "Éléments"}</button>`;
  const aside = `<aside class="sb-legend" id="sb-panel" aria-label="Liste des pièces"><button type="button" class="sb-drawer-close">Fermer</button><input type="search" class="sb-search" placeholder="Chercher ${isCar ? "une" : "un"} ${noun}  /" aria-label="Chercher ${isCar ? "une" : "un"} ${noun}" autocomplete="off" spellcheck="false"><p class="sb-search-none" role="status"></p>${legendHtml(drawn)}</aside><div class="sb-backdrop"></div>`;
  return `${navHtml({ theme: THEME, figure: true })}<figure class="iso-figure sb" id="anatomie"><div class="sb-work">${drawer}${aside}<div class="iso-plate">${corners}${stage}${controls}${flowBar(FLOWS)}</div></div></figure>${shopSection({ stores: STORES, buy: BUY, sheets: drawn.SHEETS })}${niv.html}${isCar ? footerHtml() : ""}`;
}

async function buildCreation(creation) {
  const dir = join(HERE, "creations", creation.slug);
  const url = (path) => pathToFileURL(join(dir, path)).href;
  const model = await import(url("model.mjs"));
  const { pinOf, drive, motion, readout, GEOMETRY, FIGURE, STORES, FLOWS } = model; // STORES, FLOWS : facultatifs, hors véhicules
  const modules = await Promise.all(GEOMETRY.map((name) => import(url(`geometry/${name}.mjs`))));
  const isCar = (creation.type ?? "vehicule") === "vehicule";
  const isIso = !model.PANELS; // le dessin vient du modèle ; le type ne règle que NIV, magasins et vocabulaire
  const drawn = isIso ? drawIso({ theme: THEME, dir, model, modules }) : drawPlan({ dir, model, modules });

  const theme = THEME === "light" ? "index.html" : "dark.html";
  const niv = isCar ? nivSection(Object.fromEntries(CREATIONS.filter((v) => v.statut === "publié").map((v) => [v.slug, `../${v.slug}/${theme}`]))) : { html: "", css: "", script: "" };
  const css = pageCss({ isIso, shop: Boolean(STORES || FLOWS) });
  const script = pageScript({ flows: FLOWS, data: pageData({ model, isCar, drawn }), pinOf, drive, motion, readout });
  const body = `<style>${css}${niv.css}</style>${pageBody({ model, isCar, drawn, niv })}`;
  const image = existsSync(join(HERE, "docs", creation.slug, "preview.png")) ? `${creation.slug}/preview.png` : "apercu.png";
  const share = { title: creation.titre, description: creation.resume_fr, path: `${creation.slug}/`, image };
  const page = withShare(k.pageHtml({ title: FIGURE.title, theme: THEME, body, script: kitScript() + script + niv.script, width: 1440 }).replace('<html lang="en">', '<html lang="fr-CA">'), share);

  const name = `docs/${creation.slug}/${THEME === "light" ? "index" : "dark"}.html`;
  mkdirSync(join(HERE, "docs", creation.slug), { recursive: true });
  writeFileSync(join(HERE, name), withCsp(page, { connect: isCar ? NIV_HOSTS : [] }));
  console.log("wrote", name, `${(page.length / 1024).toFixed(0)} KB`, `${drawn.used.size} pièces nommées`);
  if (drawn.audit) A.auditOrExit(drawn.audit.R, drawn.audit.P);
}
