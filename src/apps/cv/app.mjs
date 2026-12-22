// L'essentiel du CV, lisible tout de suite ; le PDF complet reste sur le site personnel.
import { PROFILE as me } from "../_commun/profil.js";

const rows = (list, esc) => `<ul class="cv-list">${list.map(([when, what, where]) => `<li><span>${esc(when)}</span><div>${where ? `<b>${esc(what)}</b><br>${esc(where)}` : esc(what)}</div></li>`).join("")}</ul>`;

export default {
  order: 14,
  name: "Mon CV",
  width: 600,
  height: 680,
  icon: `<path d="M9 4h22l8 8v32H9z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M31 4v8h8z" fill="#d5d1c2" stroke="#6d6a5c"/><circle cx="18" cy="16" r="4" fill="url(#g-blue)" stroke="#274a86"/><path d="M12 26q0-5 6-5t6 5z" fill="url(#g-blue)" stroke="#274a86"/><path d="M14 31h20M14 35h20M14 39h13" stroke="#6d6a5c" stroke-width="2"/>`,
  html: ({ esc }) => `<h3 class="cv-name">${esc(me.name)}</h3><p>${esc(me.role)}</p><p><b>${esc(me.internship)}</b></p><p class="dk-actions"><a class="dk-btn" href="${me.cv}" target="_blank" rel="noopener">Ouvrir le CV complet (PDF)</a><button type="button" class="dk-btn" data-open="contact">Me contacter</button></p><h3>Expérience en informatique</h3>${rows(me.experience, esc)}<h3>Formation</h3>${rows(me.education, esc)}<h3>Compétences</h3>${rows(Object.entries(me.skills).map(([name, list]) => [name, list.join(", ")]), esc)}`,
};
