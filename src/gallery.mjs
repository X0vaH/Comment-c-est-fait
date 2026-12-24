// Accueil : un bureau d'ordinateur (docs/index.html clair, docs/dark.html sombre). Icônes à déplacer et à ouvrir,
// chacune dans sa fenêtre. Une appli = un dossier de src/apps/ (mode d'emploi : src/apps/README.md).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";
import { APPS } from "./apps.mjs";
import { ICON_DEFS, ICON_SETS } from "./icons/index.mjs";
import { withCsp } from "./csp.mjs";
import { withShare } from "./share.mjs";
import { STYLES } from "./styles.mjs";

// Dans un <script> : « < » ne doit pas pouvoir fermer la balise.
const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Icônes dans le style de Windows XP (volumes brillants), dessinées ici. Les dégradés sont définis une seule fois.
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${grad("g-blue", "#bfe0ff", "#1b5fcf")}${grad("g-gold", "#ffedA0", "#d99a12")}${grad("g-grey", "#ffffff", "#a9a595")}${grad("g-green", "#a8f08c", "#1f8a1a")}${ICON_DEFS}</defs></svg>`;
// data-icon : redessinée selon le jeu d'icônes choisi (desk/styles.js)
const svg = ({ id, icon }) => `<svg data-icon="${id}" viewBox="0 0 48 48" aria-hidden="true">${icon}</svg>`;
// Marque du bouton « démarrer » selon le style choisi dans les paramètres
const MARKS = `<svg class="m-bureau" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21h9M9.5 21L6 11l8-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 3l8 5-6.5 5.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><svg class="m-xp" viewBox="0 0 20 20" aria-hidden="true"><path d="M1 3q4-2 8 0v7q-4-2-8 0z" fill="#f4502a"/><path d="M11 4q4 2 8 0v7q-4 2-8 0z" fill="#7fd13b"/><path d="M1 12q4-2 8 0v6q-4-2-8 0z" fill="#3ba3ff"/><path d="M11 13q4 2 8 0v6q-4 2-8 0z" fill="#ffc52e"/></svg><svg class="m-7" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#1c5fa8" stroke="#bfe3ff"/><g transform="translate(3.5 3.2) scale(.65)"><path d="M1 3q4-2 8 0v7q-4-2-8 0z" fill="#f4502a"/><path d="M11 4q4 2 8 0v7q-4 2-8 0z" fill="#7fd13b"/><path d="M1 12q4-2 8 0v6q-4-2-8 0z" fill="#3ba3ff"/><path d="M11 13q4 2 8 0v6q-4 2-8 0z" fill="#ffc52e"/></g></svg>`;

// Même logo que la barre des anatomies (src/nav.mjs)
const THEME_LOGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;

// Fenêtre d'une appli : son HTML, ou un cadre chargé à l'ouverture si l'appli a sa propre page (app.page).
const win = (app, ctx) => {
  const { id } = app;
  const title = esc(app.name);
  const body = app.page ? `<iframe class="dk-app" title="${title}" data-src="${id}/${ctx.page}"></iframe>` : app.html(ctx);
  return `<section class="dk-win" id="w-${id}" data-app="${id}" role="dialog" aria-labelledby="t-${id}" tabindex="-1"><div class="dk-bar">${svg(app)}<h2 id="t-${id}">${title}</h2><button type="button" class="dk-min" aria-label="Réduire ${title}" title="Réduire">–</button><button type="button" class="dk-max" aria-label="Agrandir ${title}" title="Agrandir">▢</button><button type="button" class="dk-close" aria-label="Fermer ${title}">×</button></div><div class="dk-body">${body}</div><footer class="dk-sheet" aria-hidden="true"><span>Le Bureau</span><b>${title}</b><span>Feuille ${APPS.indexOf(app) + 1} de ${APPS.length}</span></footer></section>`;
};

// Taille d'ouverture (app.width, app.height) ; sur petit écran, la fenêtre suit la page.
const size = ({ id, width, height }) => `#w-${id}{--w:${width}px${height ? `;top:12px;height:min(${height}px,calc(100% - var(--dk-bottom) - 24px));max-height:calc(100% - var(--dk-bottom) - 24px)` : ""}}`;
const SIZES = `@media (min-width:760px){${APPS.filter((a) => a.width).map(size).join("")}}`;

export function buildGallery({ root, creations, theme }) {
  const light = theme === "light";
  const page = light ? "index.html" : "dark.html";
  const windows = APPS.map((app) => win(app, { root, creations, theme, page, esc })).join("");
  const icons = APPS.map((app) => `<li><button type="button" class="dk-icon" data-open="${app.id}">${svg(app)}<span>${esc(app.name)}</span></button></li>`).join("");
  const dock = `<nav class="dk-dock" aria-label="Dock">${APPS.map((app) => `<button type="button" data-open="${app.id}" aria-label="${esc(app.name)}">${svg(app)}<span aria-hidden="true">${esc(app.name)}</span></button>`).join("")}</nav>`;
  const other = light ? "sombre" : "clair";
  const start = APPS.map((app) => `<li><button type="button" data-open="${app.id}">${svg(app)}<span>${esc(app.name)}</span></button></li>`).join("");
  const menu = `<header class="xp-bar" data-style="xp"><button type="button" class="xp-start" aria-expanded="false" aria-controls="xp-menu">${MARKS}<span>démarrer</span></button><div class="xp-tray"><a href="${light ? "dark.html" : "index.html"}" class="dk-theme" aria-label="Passer au thème ${other}" title="Passer au thème ${other}">${THEME_LOGO}</a><button type="button" class="xp-clock" aria-expanded="false" aria-controls="xp-cal"></button></div></header><nav class="xp-menu" id="xp-menu" aria-label="Menu démarrer" hidden><p>Le Bureau</p><ul>${start}</ul></nav><div class="xp-cal" id="xp-cal" role="dialog" aria-label="Calendrier" hidden><div class="xp-cal-title">Date et heure</div><div class="xp-cal-head"><button type="button" data-month="-1" aria-label="Mois précédent">‹</button><strong></strong><button type="button" data-month="1" aria-label="Mois suivant">›</button></div><table><thead><tr>${["D", "L", "M", "M", "J", "V", "S"].map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody></tbody></table><p class="xp-cal-label">Créations</p><ul></ul></div>`;
  // Dates de création pour le calendrier
  const events = creations.filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(v.cree ?? "")).map((v) => ({ date: v.cree, titre: v.titre, href: v.statut === "publié" ? `${v.slug}/${page}` : null }));
  // Lus à côté du module : root peut ne contenir que les données de la galerie (tests).
  const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
  // Les scripts partagent une même portée, dans cet ordre ; notes.js (menu du clic droit) se sert des applis.
  const scripts = [...["styles", "windows", "tasks", "creations", "start", "lignes"].map((f) => `./page/desk/${f}.js`), ...APPS.filter((a) => a.desk).map((a) => `./apps/${a.id}/desk.js`), "./page/desk/notes.js", "./page/theme.js"];
  const script = scripts.map(read).join("").replace("__EVENTS__", () => json(events)).replace("__STYLES__", () => json(STYLES)).replace("__ICONS__", () => json(ICON_SETS));
  const css = ["gallery", "os", "desktop-os", "desktop-styles"].map((f) => read(`./page/${f}.css`)).join("") + SIZES;
  const body = `<style>${css}</style>${DEFS}${menu}<main class="dk"><div class="dk-launch"><label for="dk-find">Ouvrir une appli</label><input id="dk-find" autocomplete="off" placeholder="Tape un nom, puis Entrée"><ul class="dk-icons">${icons}</ul></div>${windows}</main>${dock}`;
  const html = withShare(k.pageHtml({ title: "Le Bureau", theme, body, script, width: 1240 }).replace('<html lang="en">', '<html lang="fr-CA">'), {
    title: "Le Bureau",
    description: "Un bureau d'ordinateur dans le navigateur : des objets démontés pièce par pièce, des échecs, des dames et un donjon.",
    path: "",
    image: "apercu.png",
  });
  const name = `docs/${page}`;
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, name), withCsp(html, { frame: ["'self'", "https://x0vah.github.io"] }));
  return name;
}
