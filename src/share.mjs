// Aperçu d'un lien partagé (Discord, LinkedIn, Messenger…) et description pour les moteurs de recherche.
const BASE = "https://x0vah.github.io/Comment-c-est-fait/";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// path et image sont relatifs à la racine du site.
export function shareTags({ title, description, path, image }) {
  const og = { type: "website", locale: "fr_CA", site_name: "Comment c'est fait?", title, description, url: BASE + path, image: BASE + image };
  return `<meta name="description" content="${esc(description)}">${Object.entries(og).map(([k, v]) => `<meta property="og:${k}" content="${esc(v)}">`).join("")}<meta name="twitter:card" content="summary_large_image">`;
}
export const withShare = (html, info) => html.replace("</title>", () => `</title>${shareTags(info)}`);
