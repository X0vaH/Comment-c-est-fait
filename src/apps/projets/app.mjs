// Une fiche par projet de ../_commun/profil.js : les grands d'abord (avec « points »), puis les petits.
import { PROJECTS } from "../_commun/profil.js";

const tags = (p, esc) => `<ul class="pj-tech" aria-label="Technologies">${p.tech.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const actions = (p, esc) => `<p class="dk-actions">${p.app ? `<button type="button" class="dk-btn" data-open="${p.app}">Jouer ici</button>` : ""}<a class="dk-btn" href="${p.repo}" target="_blank" rel="noopener" aria-label="Code de ${esc(p.name)} sur GitHub">Voir le code</a></p>`;
const shots = (p, esc) => (p.images ? `<div class="pj-shots">${p.images.map(([file, alt]) => `<a href="projets/${file}" target="_blank" rel="noopener"><img src="projets/${file}" alt="${esc(alt)}" width="480" height="1071" loading="lazy"></a>`).join("")}</div>` : "");
const big = (p, esc) => `<article class="pj" id="p-${p.id}"><h3>${esc(p.name)}</h3><p class="pj-kind">${esc(p.kind)}</p><p>${esc(p.text)}</p><ul class="pj-points">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${shots(p, esc)}${tags(p, esc)}${actions(p, esc)}</article>`;
const small = (p, esc) => `<li class="pj" id="p-${p.id}"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p>${tags(p, esc)}${actions(p, esc)}</li>`;

export default {
  order: 12,
  name: "Mes projets",
  width: 760,
  height: 720,
  icon: `<path d="M17 14V9q0-3 3-3h8q3 0 3 3v5" fill="none" stroke="#6d4a12" stroke-width="3"/><path d="M5 16q0-3 3-3h32q3 0 3 3v22q0 3-3 3H8q-3 0-3-3z" fill="url(#g-gold)" stroke="#8a5f0a"/><path d="M5 25q19 7 38 0" fill="none" stroke="#8a5f0a" stroke-width="2"/><path d="M21 24h6v7h-6z" fill="url(#g-grey)" stroke="#6d6a5c"/>`,
  html: ({ esc }) => `${PROJECTS.filter((p) => p.points).map((p) => big(p, esc)).join("")}<h3 class="pj-more">Plus petits</h3><ul class="pj-grid">${PROJECTS.filter((p) => !p.points).map((p) => small(p, esc)).join("")}</ul>`,
};
