// Outils de dessin des jeux d'icônes (grille de 64). Les dégradés s'ajoutent à DEFS, écrit une seule fois dans la page.
export const DEFS = [];
// Dégradé de haut en bas ; x = 1 : vers le coin bas droit
export const grad = (from, to, x = 0) => {
  const id = `ic${DEFS.length}`;
  DEFS.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`);
  return `url(#${id})`;
};
export const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
export const rect = (x, y, w, h, r, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const circle = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, width = 3, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
// Roue dentée : centre, rayon des dents, rayon du creux, nombre de dents
export const gear = (cx, cy, outer, inner, teeth) => {
  const at = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  const step = (Math.PI * 2) / teeth;
  return `M${Array.from({ length: teeth }, (_, i) => { const a = i * step - Math.PI / 2; return [at(a - step * 0.32, inner), at(a - step * 0.19, outer), at(a + step * 0.19, outer), at(a + step * 0.32, inner)].join("L"); }).join("L")}z`;
};
export const KNIGHT = "M19 50C19 39 29 36 30 27C25 27 22 32 17 33C12 34 9 30 11 26C14 20 17 14 23 11L24 5L30 9C42 9 50 20 49 33C49 40 47 44 47 50Z";
export const GLOBE = "M32 7c-17 14-17 36 0 50M32 7c17 14 17 36 0 50M9 24h46M9 40h46";
