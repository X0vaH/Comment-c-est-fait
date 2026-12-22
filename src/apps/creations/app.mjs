// Une carte par création de creations/creations.json ; seules les « publié » ont un lien.
import { existsSync } from "node:fs";
import { join } from "node:path";

function card(v, { root, theme, page, esc }) {
  if (v.statut !== "publié") return `<li class="mv-card" data-statut="prep"><div class="mv-shot">En préparation</div>${text(v, esc)}</li>`;
  // Aperçu capturé par npm run preview (docs/<slug>/preview.png, et preview-dark.png pour le thème sombre)
  const find = (names) => names.find((f) => existsSync(join(root, "docs", v.slug, f)));
  const light = theme === "light";
  const shot = find([light ? "preview.png" : "preview-dark.png", "preview.png"]);
  const other = find([light ? "preview-dark.png" : "preview.png", "preview.png"]);
  const img = shot ? `<img src="${esc(v.slug)}/${shot}" data-other="${esc(v.slug)}/${other}" alt="Aperçu : ${esc(v.titre)}" width="1200" height="610">` : "";
  return `<li class="mv-card"><a href="${esc(v.slug)}/${page}"><div class="mv-shot">${img}</div>${text(v, esc)}</a></li>`;
}

function text(v, esc) {
  const meta = [v.annee, v.moteur].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("");
  return `<h3>${esc(v.titre)}</h3><p>${esc(v.resume_fr)}</p>${meta ? `<p class="mv-meta">${meta}</p>` : ""}`;
}

export default {
  order: 20,
  name: "Mes créations",
  width: 860,
  icon: `<path d="M4 11l13-2 4 5 19 1v24l-36 2z" fill="url(#g-gold)" stroke="#9a6d0a"/><path d="M10 13l26 2v14l-26 2z" fill="#fff" stroke="#8a8878"/><path d="M4 21l32-1 9 2-5 19-36 1z" fill="url(#g-gold)" stroke="#9a6d0a"/>`,
  html: (ctx) => `<ul class="mv-grid">${ctx.creations.map((v) => card(v, ctx)).join("")}</ul>`,
};
