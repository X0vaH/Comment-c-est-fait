// Barre de navigation commune à la galerie et aux pages des véhicules. Liens relatifs seulement.
export function navHtml({ theme, vehicle }) {
  const light = theme === "light";
  const gallery = `${vehicle ? "../" : ""}${light ? "index.html" : "dark.html"}`;
  const anchors = `${vehicle ? `<a href="#anatomie">Anatomie</a>` : ""}<a href="${vehicle ? gallery : ""}#niv">NIV</a>`;
  return `<nav class="nv" aria-label="Principale"><a class="nv-brand" href="${gallery}">My car</a><a href="${gallery}">Mes véhicules</a>${anchors}<a class="nv-theme" href="${light ? "dark.html" : "index.html"}" aria-label="Passer au thème ${light ? "sombre" : "clair"}" title="Passer au thème ${light ? "sombre" : "clair"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="nv-theme-fill" d="M12 3a9 9 0 0 0 0 18z"/><circle cx="12" cy="12" r="9"/></svg></a></nav>`;
}

// Boutons vers les fournisseurs, au bas de chaque page.
const SITES = [
  ["Canadian Tire", "https://www.canadiantire.ca/fr/automobile.html"],
  ["PA Super", "https://pasuper.com/fr"],
  ["NAPA", "https://www.napacanada.com/fr/"],
  ["ProDemand", "https://www1.prodemand.com/"],
];
export const footerHtml = () => `<footer class="ft"><ul>${SITES.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></li>`).join("")}</ul></footer>`;
