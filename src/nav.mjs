// Barre de navigation commune à la galerie et aux pages des véhicules. Liens relatifs seulement.
import { readFileSync } from "node:fs";
import { STYLES } from "./styles.mjs";

// Style du bureau, choisi dans les paramètres de l'accueil, appliqué aussi aux pages des créations
const os = (file) => readFileSync(new URL(`./page/${file}`, import.meta.url), "utf8");

export function navHtml({ theme, figure }) {
  const light = theme === "light";
  const gallery = `${figure ? "../" : ""}${light ? "index.html" : "dark.html"}`;
  const anchors = figure ? `<a href="#anatomie">Anatomie</a>` : "";
  return `<nav class="nv" aria-label="Principale"><a class="nv-brand" href="${gallery}">Le Bureau</a><a href="${gallery}#creations">Mes créations</a>${anchors}<a class="nv-theme" href="${light ? "dark.html" : "index.html"}" aria-label="Passer au thème ${light ? "sombre" : "clair"}" title="Passer au thème ${light ? "sombre" : "clair"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="nv-theme-fill" d="M12 3a9 9 0 0 0 0 18z"/><circle cx="12" cy="12" r="9"/></svg></a></nav>${figure ? `<style>${os("os.css")}</style><script>${os("os.js").replace("__OS__", JSON.stringify(STYLES.map((s) => s.id)))}</script><script>${os("theme.js")}</script>` : ""}`;
}

// Boutons vers les fournisseurs, au bas de chaque page.
const SITES = [
  ["Canadian Tire", "https://www.canadiantire.ca/fr/automobile.html"],
  ["PA Super", "https://pasuper.com/fr"],
  ["NAPA", "https://www.napacanada.com/fr/"],
  ["ProDemand", "https://www1.prodemand.com/"],
];
export const footerHtml = () => `<footer class="ft"><ul>${SITES.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></li>`).join("")}</ul></footer>`;
