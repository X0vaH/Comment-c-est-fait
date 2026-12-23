export default {
  order: 80,
  name: "Fond d'écran",
  icon: `<rect x="5" y="8" width="38" height="32" rx="2" fill="#fff" stroke="#6d6a5c"/><path d="M9 12h30v24H9z" fill="url(#g-blue)"/><circle cx="31" cy="19" r="4" fill="url(#g-gold)"/><path d="M9 36l11-13 8 9 4-4 7 8z" fill="url(#g-green)"/>`,
  html: () => `<p>Le fond « Lignes » suit l'heure et la souris : tire les collines, clique pour lancer une onde.</p><p class="dk-actions"><button type="button" class="dk-btn" data-wall-reset>Lignes animées</button><button type="button" class="dk-btn" data-wall-plain>Jaune uni</button></p><p>Ou choisis une vidéo, un GIF ou une image qui est sur ton ordinateur. Le fichier reste dans ce navigateur : il n'est ni envoyé ni publié.</p><p class="dk-actions"><label class="dk-btn">Choisir un fichier<input type="file" accept="video/mp4,video/webm,image/*" data-wall hidden></label><span role="status"></span></p><h3>Mes fonds d'écran</h3><ul class="dk-walls"></ul>`,
};
