export default {
  order: 90,
  name: "Paramètres",
  icon: `<path d="M20 4h8l1 6 4 2 6-3 4 7-5 4v8l5 4-4 7-6-3-4 2-1 6h-8l-1-6-4-2-6 3-4-7 5-4v-8l-5-4 4-7 6 3 4-2z" fill="url(#g-grey)" stroke="#6d6a5c"/><circle cx="24" cy="24" r="7" fill="url(#g-blue)" stroke="#274a86"/>`,
  html: () => `<fieldset><legend>Bouton Windows</legend>${[["xp", "Windows XP"], ["7", "Windows 7"]].map(([v, t]) => `<label><input type="radio" name="style" value="${v}"> ${t}</label>`).join("")}</fieldset><fieldset><legend>Couleur de la barre des tâches</legend><label><input type="color"> Choisir une couleur</label><button type="button" class="dk-btn" data-color-reset>Couleur d'origine</button></fieldset>`,
};
