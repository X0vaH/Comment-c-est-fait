export default {
  order: 70,
  name: "Nouveau modèle",
  icon: `<path d="M9 4h21l9 9v30H9z" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M30 4v9h9z" fill="#fff" stroke="#6d6a5c"/><path d="M14 17h18M14 22h18M14 27h9" stroke="#5a86c8" stroke-width="2"/><circle cx="33" cy="34" r="11" fill="url(#g-green)" stroke="#155e12"/><path d="M33 28v12M27 34h12" stroke="#fff" stroke-width="4"/>`,
  html: () => `<form class="dk-form"><label for="dk-name">Qu'est-ce qu'on démonte ?</label><input id="dk-name" required maxlength="80" placeholder="Une tour d'ordinateur"><label for="dk-wish">Décris ce que tu veux voir</label><textarea id="dk-wish" rows="4" maxlength="2000" placeholder="Toutes les pièces, leur rôle et comment elles sont branchées."></textarea><button class="dk-btn">Écrire le prompt</button></form><div class="dk-result" hidden><label for="dk-prompt">Colle ce prompt dans Claude Code, dans le dossier du projet</label><textarea id="dk-prompt" rows="5" readonly></textarea><p class="dk-actions"><button type="button" class="dk-btn" data-copy>Copier le prompt</button><span role="status"></span></p></div>`,
};
