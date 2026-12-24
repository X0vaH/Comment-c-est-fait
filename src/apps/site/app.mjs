const SITE = "https://x0vah.github.io/";

// Sans allow-same-origin : mon site est sur la même adresse que Le Bureau, il pourrait sinon lire ses notes et réglages.
export default {
  order: 30,
  name: "Mon site web",
  width: 860,
  icon: `<circle cx="24" cy="24" r="19" fill="url(#g-blue)" stroke="#1d437f"/><path d="M12 13q9-6 15-2l-4 6 5 4-6 4-2 8-6-5 1-6-6-2zM31 27l9-3q0 9-8 14l-4-5z" fill="url(#g-green)"/><ellipse cx="18" cy="13" rx="10" ry="6" fill="#fff" opacity=".4"/>`,
  html: () => `<p class="dk-actions"><a class="dk-btn" href="${SITE}" target="_blank" rel="noopener">Ouvrir mon site dans un onglet</a></p><iframe title="Mon site web" data-src="${SITE}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>`,
};
