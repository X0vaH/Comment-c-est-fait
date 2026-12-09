// Panneau latéral d'une création : toutes les pièces dessinées, groupées par système (listes repliées au chargement),
// en français et en anglais.
const quote = (s) => s.replace(/"/g, "&quot;");

// Bouton œil : masque une pièce ou un système (aria-pressed = masqué).
const eye = (attr, name) => `<button type="button" class="sb-eye" ${attr} aria-pressed="false" aria-label="Masquer ${quote(name)}" title="Masquer ou afficher"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z"/><circle cx="8" cy="8" r="2"/><path class="sb-slash" d="M3 14 13 2"/></svg></button>`;

export function legendHtml({ SYSTEMS, PARTS, used }) {
  return Object.entries(SYSTEMS)
    .map(([sys, [fr, en]]) => {
      const list = Object.entries(PARTS).filter(([id, p]) => p[2] === sys && used.has(id));
      if (!list.length) return "";
      const head = `<div class="sb-row sb-head"><h3><button type="button" class="sb-cat" data-sys="${sys}" title="Isoler toute la catégorie">${fr} <span>${en}</span></button></h3><button type="button" class="sb-fold" data-fold="${sys}" aria-expanded="false" aria-controls="sb-list-${sys}" aria-label="Pièces du système ${quote(fr)} (${list.length})"><span>${list.length}</span></button>${eye(`data-hide-sys="${sys}"`, `le système ${fr}`)}</div>`;
      const items = list.map(([id, p]) => `<li class="sb-row"><button type="button" data-part="${id}"><span class="sb-fr">${p[0]}</span><span class="sb-en">${p[1]}</span></button>${eye(`data-hide="${id}"`, p[0])}</li>`).join("");
      return `<section class="sb-sys">${head}<ol id="sb-list-${sys}" hidden>${items}</ol></section>`;
    })
    .join("");
}
