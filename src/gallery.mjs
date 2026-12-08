// Galerie « Mes véhicules / My vehicles » : docs/index.html (clair) et docs/dark.html (sombre).
// Une carte par véhicule de vehicles/vehicles.json ; seules les cartes « publié » ont un lien. Liens relatifs seulement.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";
import { footerHtml, navHtml } from "./nav.mjs";
import { loadConfigurations } from "../services/specs.mjs";
import { detailsOf } from "./niv-data.mjs";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildGallery({ root, vehicles, theme }) {
  const light = theme === "light";
  const page = light ? "index.html" : "dark.html";
  const card = (v) => {
    const ready = v.statut === "publié";
    // Aperçu capturé par npm run preview (docs/<slug>/preview.png, et preview-dark.png pour le thème sombre)
    const shot = [light ? "preview.png" : "preview-dark.png", "preview.png"].find((f) => existsSync(join(root, "docs", v.slug, f)));
    const img = ready && shot ? `<img src="${esc(v.slug)}/${shot}" alt="Aperçu : ${esc(v.titre)}" width="1200" height="610" loading="lazy">` : `<span class="mv-blank" aria-hidden="true"></span>`;
    const meta = `<p class="mv-meta"><span>${esc(v.annee)}</span><span>${esc(v.moteur)}</span></p>`;
    const text = `<h2 class="mv-title">${esc(v.titre)}</h2><p class="mv-title-en" lang="en">${esc(v.title)}</p><p class="mv-sum">${esc(v.resume_fr)}</p><p class="mv-sum-en" lang="en">${esc(v.resume_en)}</p>`;
    if (!ready) return `<li class="mv-card" data-statut="prep"><div class="mv-shot">${img}<span class="mv-badge">En préparation</span></div>${meta}${text}</li>`;
    return `<li class="mv-card"><a class="mv-link" href="${esc(v.slug)}/${page}"><div class="mv-shot">${img}</div>${meta}${text}<span class="mv-go">Voir l'anatomie</span></a></li>`;
  };
  const next = `<li class="mv-card mv-next"><span class="mv-plus" aria-hidden="true">+</span><h2 class="mv-title">Prochain véhicule</h2><p class="mv-sum">Bientôt : mon prochain véhicule</p><p class="mv-sum-en" lang="en">Coming soon: my next vehicle</p></li>`;
  // nav.css est lu à côté du module : root peut ne contenir que les données de la galerie (tests).
  const css = readFileSync(new URL("./page/nav.css", import.meta.url), "utf8") + readFileSync(join(root, "src/page/gallery.css"), "utf8");
  // Les mêmes fonctions que le terminal (services/), insérées sans leurs « export ».
  const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/^export /gm, "");
  const pages = Object.fromEntries(vehicles.filter((v) => v.statut === "publié").map((v) => [v.slug, `${v.slug}/${page}`]));
  const data = JSON.stringify({ configurations: loadConfigurations().map((c) => ({ ...c, details: detailsOf(c) })), pages }).replace(/</g, "\\u003c");
  const script = source("../services/vin.mjs") + source("../services/match.mjs") + source("./page/niv.js").replace("__NIV__", () => data);
  const niv = `<section class="niv" id="niv" aria-labelledby="niv-h"><h2 id="niv-h">Identifier un véhicule</h2><form class="niv-form" novalidate><label for="niv-input">NIV (17 caractères)</label><div class="niv-row"><input class="niv-input" id="niv-input" type="text" maxlength="25" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button type="submit">Identifier</button></div><span class="niv-reveal"><label><input type="checkbox"> Montrer pendant la saisie</label></span></form><p class="niv-note">Le NIV n'est pas conservé. Le numéro de série ne quitte pas ton appareil.</p><p class="niv-status" role="status"></p><div class="niv-result"></div></section>`;
  const body = `<style>${css}</style>${navHtml({ theme, vehicle: false })}<header class="mv-head"><p class="mv-kicker"><span>Anatomies isométriques</span></p><h1>Mes véhicules <span lang="en">· My vehicles</span></h1><p class="mv-lede">Mes véhicules démontés en isométrique : pièces nommées en français et en anglais, fiches et prix en magasin.</p></header><ul class="mv-grid">${vehicles.map(card).join("")}${next}</ul>${niv}${footerHtml()}`;
  const html = k.pageHtml({ title: "Mes véhicules · My vehicles", theme, body, script, width: 1240 }).replace('<html lang="en">', '<html lang="fr-CA">');
  const name = `docs/${page}`;
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, name), html);
  return name;
}
