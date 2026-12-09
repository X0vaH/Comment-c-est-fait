// Galerie « Mes créations / My creations » : docs/index.html (clair) et docs/dark.html (sombre).
// Une carte par création de creations/creations.json ; seules les cartes « publié » ont un lien. Liens relatifs seulement.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";
import { navHtml } from "./nav.mjs";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildGallery({ root, vehicles, theme }) {
  const light = theme === "light";
  const page = light ? "index.html" : "dark.html";
  const card = (v) => {
    const ready = v.statut === "publié";
    // Aperçu capturé par npm run preview (docs/<slug>/preview.png, et preview-dark.png pour le thème sombre)
    const shot = [light ? "preview.png" : "preview-dark.png", "preview.png"].find((f) => existsSync(join(root, "docs", v.slug, f)));
    const img = ready && shot ? `<img src="${esc(v.slug)}/${shot}" alt="Aperçu : ${esc(v.titre)}" width="1200" height="610" loading="lazy">` : `<span class="mv-blank" aria-hidden="true"></span>`;
    const meta = [v.annee, v.moteur].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("");
    const text = `<h2 class="mv-title">${esc(v.titre)}</h2><p class="mv-title-en" lang="en">${esc(v.title)}</p><p class="mv-sum">${esc(v.resume_fr)}</p>${meta ? `<p class="mv-meta">${meta}</p>` : ""}`;
    const type = `data-type="${esc(v.type ?? "vehicule")}"`;
    if (!ready) return `<li class="mv-card" ${type} data-statut="prep"><div class="mv-shot"><span class="mv-badge">En préparation</span></div><div class="mv-text">${text}</div></li>`;
    return `<li class="mv-card" ${type}><a class="mv-link" href="${esc(v.slug)}/${page}"><div class="mv-shot">${img}</div><div class="mv-text">${text}<span class="mv-go">Démonter</span></div></a></li>`;
  };
  const next = `<li class="mv-card mv-next"><h2 class="mv-title">Prochaine création</h2><p class="mv-sum">Bientôt : ma prochaine création</p></li>`;
  // Vraies pièces, prises dans les fiches : la question du titre change et mène à la fiche.
  const asks = vehicles.filter((v) => v.statut === "publié").flatMap((v) => (v.vedettes ?? []).flatMap((ref) => {
    const [sys, id] = ref.split("/");
    const file = join(root, "creations", v.slug, "parts", `${sys}.json`);
    const part = existsSync(file) && JSON.parse(readFileSync(file, "utf8"))[id];
    return part ? [{ fr: part.fr, en: part.en, href: `${v.slug}/${page}#p-${id}` }] : [];
  }));
  const first = asks[0];
  const ask = first ? `<p class="mv-ask">Par exemple : <a href="${esc(first.href)}">${esc(first.fr)}</a> <span lang="en">${esc(first.en)}</span></p>` : "";
  const script = `const ASKS=${JSON.stringify(asks).replace(/</g, "\\u003c")};
const ask=document.querySelector(".mv-ask");
if(ask&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let i=0;const a=ask.querySelector("a"),en=ask.querySelector("span");
setInterval(()=>{if(ask.matches(":hover")||ask.contains(document.activeElement))return;const x=ASKS[++i%ASKS.length];a.textContent=x.fr;a.setAttribute("href",x.href);en.textContent=x.en;},3200)}`;
  // nav.css est lu à côté du module : root peut ne contenir que les données de la galerie (tests).
  const css = readFileSync(new URL("./page/nav.css", import.meta.url), "utf8") + readFileSync(join(root, "src/page/gallery.css"), "utf8");
  const body = `<style>${css}</style>${navHtml({ theme, figure: false })}<header class="mv-head"><h1>Comment c'est fait?</h1>${ask}<p class="mv-lede">Mes créations, démontées pièce par pièce et nommées en français et en anglais.</p></header><ul class="mv-grid">${vehicles.map(card).join("")}${next}</ul>`;
  const html = k.pageHtml({ title: "Comment c'est fait? · Mes créations", theme, body, script, width: 1240 }).replace('<html lang="en">', '<html lang="fr-CA">');
  const name = `docs/${page}`;
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, name), html);
  return name;
}
