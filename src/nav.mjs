// Barre de navigation commune à la galerie et aux pages des véhicules. Liens relatifs seulement.
export function navHtml({ theme, vehicle }) {
  const light = theme === "light";
  const gallery = `${vehicle ? "../" : ""}${light ? "index.html" : "dark.html"}`;
  const anchors = vehicle ? `<a href="#anatomie">Anatomie</a><a href="#specifications">Spécifications</a>` : "";
  return `<nav class="nv" aria-label="Principale"><a class="nv-brand" href="${gallery}">My car</a><a href="${gallery}">Mes véhicules</a>${anchors}<a class="nv-theme" href="${light ? "dark.html" : "index.html"}">${light ? "Thème sombre" : "Thème clair"}</a></nav>`;
}
