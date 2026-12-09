// Accueil : un bureau d'ordinateur (docs/index.html clair, docs/dark.html sombre). Icônes à déplacer et à ouvrir,
// chacune dans sa fenêtre. Une carte par création de creations/creations.json ; seules les « publié » ont un lien.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";

const SITE = "https://x0vah.github.io/";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Icônes dans le style de Windows XP (volumes brillants), dessinées ici. Les dégradés sont définis une seule fois.
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${grad("g-blue", "#bfe0ff", "#1b5fcf")}${grad("g-gold", "#ffedA0", "#d99a12")}${grad("g-grey", "#ffffff", "#a9a595")}${grad("g-green", "#a8f08c", "#1f8a1a")}</defs></svg>`;
const svg = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
const ICONS = {
  parametres: svg(`<path d="M20 4h8l1 6 4 2 6-3 4 7-5 4v8l5 4-4 7-6-3-4 2-1 6h-8l-1-6-4-2-6 3-4-7 5-4v-8l-5-4 4-7 6 3 4-2z" fill="url(#g-grey)" stroke="#6d6a5c"/><circle cx="24" cy="24" r="7" fill="url(#g-blue)" stroke="#274a86"/>`),
  bienvenue: svg(`<path d="M5 9q0-3 3-3h30q3 0 3 3v23q0 3-3 3H8q-3 0-3-3z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M9 10h28v21H9z" fill="url(#g-blue)" stroke="#274a86"/><path d="M10 11h26v6q-14 2-26 10z" fill="#fff" opacity=".35"/><path d="M18 35h10l3 6H15z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M8 41h30v3H8z" fill="url(#g-grey)" stroke="#6d6a5c"/>`),
  creations: svg(`<path d="M4 11l13-2 4 5 19 1v24l-36 2z" fill="url(#g-gold)" stroke="#9a6d0a"/><path d="M10 13l26 2v14l-26 2z" fill="#fff" stroke="#8a8878"/><path d="M4 21l32-1 9 2-5 19-36 1z" fill="url(#g-gold)" stroke="#9a6d0a"/>`),
  site: svg(`<circle cx="24" cy="24" r="19" fill="url(#g-blue)" stroke="#1d437f"/><path d="M12 13q9-6 15-2l-4 6 5 4-6 4-2 8-6-5 1-6-6-2zM31 27l9-3q0 9-8 14l-4-5z" fill="url(#g-green)"/><ellipse cx="18" cy="13" rx="10" ry="6" fill="#fff" opacity=".4"/>`),
  nouveau: svg(`<path d="M9 4h21l9 9v30H9z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M30 4v9h9z" fill="#fff" stroke="#6d6a5c"/><path d="M14 17h18M14 22h18M14 27h9" stroke="#5a86c8" stroke-width="2"/><circle cx="33" cy="34" r="11" fill="url(#g-green)" stroke="#155e12"/><path d="M33 28v12M27 34h12" stroke="#fff" stroke-width="4"/>`),
  fond: svg(`<rect x="5" y="8" width="38" height="32" rx="2" fill="#fff" stroke="#6d6a5c"/><path d="M9 12h30v24H9z" fill="url(#g-blue)"/><circle cx="31" cy="19" r="4" fill="url(#g-gold)"/><path d="M9 36l11-13 8 9 4-4 7 8z" fill="url(#g-green)"/>`),
};
// Marque du bouton « démarrer » selon le style choisi dans les paramètres
const MARKS = `<svg class="m-xp" viewBox="0 0 20 20" aria-hidden="true"><path d="M1 3q4-2 8 0v7q-4-2-8 0z" fill="#f4502a"/><path d="M11 4q4 2 8 0v7q-4 2-8 0z" fill="#7fd13b"/><path d="M1 12q4-2 8 0v6q-4-2-8 0z" fill="#3ba3ff"/><path d="M11 13q4 2 8 0v6q-4 2-8 0z" fill="#ffc52e"/></svg><svg class="m-7" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#1c5fa8" stroke="#bfe3ff"/><g transform="translate(3.5 3.2) scale(.65)"><path d="M1 3q4-2 8 0v7q-4-2-8 0z" fill="#f4502a"/><path d="M11 4q4 2 8 0v7q-4 2-8 0z" fill="#7fd13b"/><path d="M1 12q4-2 8 0v6q-4-2-8 0z" fill="#3ba3ff"/><path d="M11 13q4 2 8 0v6q-4 2-8 0z" fill="#ffc52e"/></g></svg><svg class="m-10" viewBox="0 0 20 20" aria-hidden="true"><path d="M1 4l7-1v6.5H1z" fill="currentColor"/><path d="M9 2.8L19 1.5v8H9z" fill="currentColor"/><path d="M1 10.5h7V17l-7-1z" fill="currentColor"/><path d="M9 10.5h10v8L9 17.2z" fill="currentColor"/></svg><svg class="m-11" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h7.5v7.5H2z" fill="#0a84e0"/><path d="M10.5 2H18v7.5h-7.5z" fill="#0a84e0"/><path d="M2 10.5h7.5V18H2z" fill="#0a84e0"/><path d="M10.5 10.5H18V18h-7.5z" fill="#0a84e0"/></svg>`;
// Le même dessin pour Windows 10 (aplats) et 11 (formes arrondies) ; XP et 7 partagent les volumes brillants.
const FLAT = {
  "bienvenue": "<rect x=\"6\" y=\"8\" width=\"36\" height=\"25\" rx=\"0\" fill=\"#0078d7\"/><rect x=\"21\" y=\"33\" width=\"6\" height=\"6\" rx=\"0\" fill=\"#9aa0a6\"/><rect x=\"14\" y=\"39\" width=\"20\" height=\"3\" rx=\"0\" fill=\"#9aa0a6\"/>",
  "creations": "<path d=\"M5 10h15l4 5h19v24H5z\" fill=\"#dca93a\"/><rect x=\"5\" y=\"19\" width=\"38\" height=\"20\" rx=\"0\" fill=\"#ffd667\"/>",
  "site": "<circle cx=\"24\" cy=\"24\" r=\"19\" fill=\"#0078d7\"/><path d=\"M6 24h36M24 6c-12 10-12 26 0 36M24 6c12 10 12 26 0 36\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/>",
  "nouveau": "<path d=\"M10 5h19l9 9v29H10z\" fill=\"#e8e8e8\"/><path d=\"M29 5v9h9z\" fill=\"#b5b5b5\"/><rect x=\"21\" y=\"24\" width=\"22\" height=\"22\" rx=\"0\" fill=\"#107c10\"/><path d=\"M32 29v12M26 35h12\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
  "fond": "<rect x=\"5\" y=\"9\" width=\"38\" height=\"30\" rx=\"0\" fill=\"#0078d7\"/><path d=\"M5 39l13-15 9 10 5-5 11 10z\" fill=\"#fff\"/><circle cx=\"33\" cy=\"17\" r=\"4\" fill=\"#fff\"/>",
  "parametres": "<path d=\"M20 4h8l1 6 4 2 6-3 4 7-5 4v8l5 4-4 7-6-3-4 2-1 6h-8l-1-6-4-2-6 3-4-7 5-4v-8l-5-4 4-7 6 3 4-2z\" fill=\"#6b6b6b\"/><circle cx=\"24\" cy=\"24\" r=\"7\" fill=\"#fff\"/>"
};
const SOFT = {
  "bienvenue": "<rect x=\"5\" y=\"8\" width=\"38\" height=\"27\" rx=\"5\" fill=\"#1a6fd4\"/><rect x=\"8\" y=\"11\" width=\"32\" height=\"21\" rx=\"3\" fill=\"#6cc4ff\"/><rect x=\"16\" y=\"37\" width=\"16\" height=\"5\" rx=\"2.5\" fill=\"#b9c2cf\"/>",
  "creations": "<rect x=\"5\" y=\"10\" width=\"22\" height=\"14\" rx=\"5\" fill=\"#e8a317\"/><rect x=\"5\" y=\"15\" width=\"38\" height=\"26\" rx=\"6\" fill=\"#f7bc2f\"/><rect x=\"5\" y=\"21\" width=\"38\" height=\"20\" rx=\"6\" fill=\"#ffd45e\"/>",
  "site": "<circle cx=\"24\" cy=\"24\" r=\"19\" fill=\"#2f8fe8\"/><path d=\"M13 12q10-6 16-1-8 3-3 8t-5 8q0 7-5 6-1-7-8-9 0-8 5-12z\" fill=\"#58d68d\"/><circle cx=\"34\" cy=\"33\" r=\"5\" fill=\"#58d68d\"/>",
  "nouveau": "<rect x=\"9\" y=\"5\" width=\"29\" height=\"38\" rx=\"6\" fill=\"#cfd8e6\"/><rect x=\"14\" y=\"13\" width=\"19\" height=\"3\" rx=\"1.5\" fill=\"#7d8aa0\"/><rect x=\"14\" y=\"20\" width=\"14\" height=\"3\" rx=\"1.5\" fill=\"#7d8aa0\"/><circle cx=\"33\" cy=\"34\" r=\"11\" fill=\"#2bb673\"/><path d=\"M33 29v10M28 34h10\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>",
  "fond": "<rect x=\"5\" y=\"8\" width=\"38\" height=\"32\" rx=\"8\" fill=\"#58b4f5\"/><circle cx=\"32\" cy=\"18\" r=\"5\" fill=\"#ffe27a\"/><path d=\"M5 34l13-13 10 10 5-4 10 9q-1 4-8 4H13q-8 0-8-6z\" fill=\"#2f8f6b\"/>",
  "parametres": "<path d=\"M20 4h8l1 6 4 2 6-3 4 7-5 4v8l5 4-4 7-6-3-4 2-1 6h-8l-1-6-4-2-6 3-4-7 5-4v-8l-5-4 4-7 6 3 4-2z\" fill=\"#8793a6\" stroke=\"#8793a6\" stroke-width=\"4\" stroke-linejoin=\"round\"/><circle cx=\"24\" cy=\"24\" r=\"8\" fill=\"#eef2f8\"/>"
};
for (const id of Object.keys(ICONS)) ICONS[id] = svg(`<g class="i-gloss">${ICONS[id].replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><g class="i-10">${FLAT[id]}</g><g class="i-11">${SOFT[id]}</g>`);
const APPS = [
  ["bienvenue", "Bienvenue"],
  ["creations", "Mes créations"],
  ["site", "Mon site web"],
  ["nouveau", "Nouveau modèle"],
  ["fond", "Fond d'écran"],
  ["parametres", "Paramètres"],
];

// Même logo que la barre des anatomies (src/nav.mjs)
const THEME_LOGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;

const win = (id, title, body) => `<section class="dk-win" id="w-${id}" data-app="${id}" role="dialog" aria-labelledby="t-${id}" tabindex="-1"><div class="dk-bar">${ICONS[id]}<h2 id="t-${id}">${esc(title)}</h2><button type="button" class="dk-close" aria-label="Fermer ${esc(title)}">×</button></div><div class="dk-body">${body}</div></section>`;

export function buildGallery({ root, vehicles, theme }) {
  const light = theme === "light";
  const page = light ? "index.html" : "dark.html";
  const card = (v) => {
    const ready = v.statut === "publié";
    // Aperçu capturé par npm run preview (docs/<slug>/preview.png, et preview-dark.png pour le thème sombre)
    const shot = [light ? "preview.png" : "preview-dark.png", "preview.png"].find((f) => existsSync(join(root, "docs", v.slug, f)));
    const img = ready && shot ? `<img src="${esc(v.slug)}/${shot}" alt="Aperçu : ${esc(v.titre)}" width="1200" height="610">` : "";
    const meta = [v.annee, v.moteur].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("");
    const text = `<h3>${esc(v.titre)}</h3><p>${esc(v.resume_fr)}</p>${meta ? `<p class="mv-meta">${meta}</p>` : ""}`;
    if (!ready) return `<li class="mv-card" data-statut="prep"><div class="mv-shot">En préparation</div>${text}</li>`;
    return `<li class="mv-card"><a href="${esc(v.slug)}/${page}"><div class="mv-shot">${img}</div>${text}</a></li>`;
  };
  const windows = [
    win("bienvenue", "Bienvenue", `<h1>Comment c'est fait?</h1><p>Mon bureau d'atelier : je démonte des choses pièce par pièce pour comprendre comment elles marchent.</p><p>Ouvre une icône pour commencer. Tu peux aussi les déplacer.</p><p class="dk-actions"><button type="button" class="dk-btn" data-open="creations">Voir mes créations</button><button type="button" class="dk-btn" data-open="nouveau">Créer un nouveau modèle</button></p>`),
    win("creations", "Mes créations", `<ul class="mv-grid">${vehicles.map(card).join("")}</ul>`),
    win("site", "Mon site web", `<p class="dk-actions"><a class="dk-btn" href="${SITE}" target="_blank" rel="noopener">Ouvrir mon site dans un onglet</a></p><iframe title="Mon site web" data-src="${SITE}" sandbox="allow-scripts allow-same-origin allow-popups"></iframe>`),
    win("nouveau", "Nouveau modèle", `<form class="dk-form"><label for="dk-name">Qu'est-ce qu'on démonte ?</label><input id="dk-name" required maxlength="80" placeholder="Une tour d'ordinateur"><label for="dk-wish">Décris ce que tu veux voir</label><textarea id="dk-wish" rows="4" maxlength="2000" placeholder="Toutes les pièces, leur rôle et comment elles sont branchées."></textarea><button class="dk-btn">Écrire le prompt</button></form><div class="dk-result" hidden><label for="dk-prompt">Colle ce prompt dans Claude Code, dans le dossier du projet</label><textarea id="dk-prompt" rows="7" readonly></textarea><p class="dk-actions"><button type="button" class="dk-btn" data-copy>Copier le prompt</button><span role="status"></span></p></div>`),
    win("fond", "Fond d'écran", `<p>Choisis une vidéo, un GIF ou une image qui est sur ton ordinateur. Le fichier reste dans ce navigateur : il n'est ni envoyé ni publié.</p><p class="dk-actions"><label class="dk-btn">Choisir un fichier<input type="file" accept="video/mp4,video/webm,image/*" data-wall hidden></label><button type="button" class="dk-btn" data-wall-reset>Remettre le fond jaune</button><span role="status"></span></p><h3>Mes fonds d'écran</h3><ul class="dk-walls"></ul>`),
    win("parametres", "Paramètres", `<fieldset><legend>Bouton Windows</legend>${[["xp", "Windows XP"], ["7", "Windows 7"], ["10", "Windows 10"], ["11", "Windows 11"]].map(([v, t]) => `<label><input type="radio" name="style" value="${v}"> ${t}</label>`).join("")}</fieldset><fieldset><legend>Couleur de la barre des tâches</legend><label><input type="color"> Choisir une couleur</label><button type="button" class="dk-btn" data-color-reset>Couleur d'origine</button></fieldset>`),
  ].join("");
  const icons = APPS.map(([id, name]) => `<li><button type="button" class="dk-icon" data-open="${id}">${ICONS[id]}<span>${esc(name)}</span></button></li>`).join("");
  const other = light ? "sombre" : "clair";
  const start = APPS.map(([id, name]) => `<li><button type="button" data-open="${id}">${ICONS[id]}<span>${esc(name)}</span></button></li>`).join("");
  const menu = `<header class="xp-bar" data-style="xp"><button type="button" class="xp-start" aria-expanded="false" aria-controls="xp-menu">${MARKS}<span>démarrer</span></button><div class="xp-tray"><a href="${light ? "dark.html" : "index.html"}" class="dk-theme" aria-label="Passer au thème ${other}" title="Passer au thème ${other}">${THEME_LOGO}</a><button type="button" class="xp-clock" aria-expanded="false" aria-controls="xp-cal"></button></div></header><nav class="xp-menu" id="xp-menu" aria-label="Menu démarrer" hidden><p>Comment c'est fait?</p><ul>${start}</ul></nav><div class="xp-cal" id="xp-cal" role="dialog" aria-label="Calendrier" hidden><div class="xp-cal-title">Date et heure</div><div class="xp-cal-head"><button type="button" data-month="-1" aria-label="Mois précédent">‹</button><strong></strong><button type="button" data-month="1" aria-label="Mois suivant">›</button></div><table><thead><tr>${["D", "L", "M", "M", "J", "V", "S"].map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody></tbody></table><p class="xp-cal-label">Créations</p><ul></ul></div>`;
  // Dates de création pour le calendrier
  const events = vehicles.filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(v.cree ?? "")).map((v) => ({ date: v.cree, titre: v.titre, href: v.statut === "publié" ? `${v.slug}/${page}` : null }));
  // desktop.js est lu à côté du module : root peut ne contenir que les données de la galerie (tests).
  const script = readFileSync(new URL("./page/desktop.js", import.meta.url), "utf8").replace("__EVENTS__", () => JSON.stringify(events).replace(/</g, "\u003c"));
  const css = readFileSync(join(root, "src/page/gallery.css"), "utf8") + readFileSync(new URL("./page/os.css", import.meta.url), "utf8") + readFileSync(new URL("./page/desktop-os.css", import.meta.url), "utf8");
  const body = `<style>${css}</style>${DEFS}${menu}<main class="dk"><ul class="dk-icons">${icons}</ul>${windows}</main>`;
  const html = k.pageHtml({ title: "Comment c'est fait?", theme, body, script, width: 1240 }).replace('<html lang="en">', '<html lang="fr-CA">');
  const name = `docs/${page}`;
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, name), html);
  return name;
}
