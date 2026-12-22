import { PROFILE as me } from "../_commun/profil.js";

export default {
  order: 16,
  name: "Me contacter",
  width: 480,
  icon: `<path d="M4 12h40v27H4z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M4 39l15-14M44 39L29 25" stroke="#6d6a5c" stroke-width="1.5"/><path d="M4 12l20 17 20-17z" fill="#fff" stroke="#6d6a5c"/><circle cx="37" cy="13" r="7" fill="url(#g-green)" stroke="#1c6b18"/><path d="M34 13l2 3 4-5" fill="none" stroke="#fff" stroke-width="2"/>`,
  html: ({ esc }) => `<p><b>${esc(me.internship)}</b></p><ul class="cv-list"><li><span>Courriel</span><a href="mailto:${me.email}">${me.email}</a></li><li><span>GitHub</span><a href="${me.github}" target="_blank" rel="noopener">${me.github.replace("https://", "")}</a></li><li><span>Ville</span>${esc(me.city)}</li><li><span>Langues</span>${esc(me.languages)}</li></ul><p class="dk-actions"><a class="dk-btn" href="mailto:${me.email}">M'écrire</a><button type="button" class="dk-btn" id="copy-mail" data-email="${me.email}">Copier le courriel</button><span role="status" id="copy-done"></span></p>`,
};
