import { PROFILE } from "../_commun/profil.js";

export default {
  order: 10,
  name: "Bienvenue",
  icon: `<path d="M5 9q0-3 3-3h30q3 0 3 3v23q0 3-3 3H8q-3 0-3-3z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M9 10h28v21H9z" fill="url(#g-blue)" stroke="#274a86"/><path d="M10 11h26v6q-14 2-26 10z" fill="#fff" opacity=".35"/><path d="M18 35h10l3 6H15z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M8 41h30v3H8z" fill="url(#g-grey)" stroke="#6d6a5c"/>`,
  html: () => `<h1>Comment c'est fait?</h1><p>Le bureau d'${PROFILE.name}. ${PROFILE.internship}</p><p>C'est aussi mon atelier : je démonte des choses pièce par pièce pour comprendre comment elles marchent.</p><p>Il y a aussi des jeux : les échecs, et deux que j'ai programmés, les dames et le donjon. Ouvre une icône pour commencer.</p><p class="dk-actions"><button type="button" class="dk-btn" data-open="projets">Voir mes projets</button><button type="button" class="dk-btn" data-open="cv">Mon CV</button><button type="button" class="dk-btn" data-open="creations">Voir mes créations</button><button type="button" class="dk-btn" data-open="donjon">Jouer au donjon</button></p>`,
};
