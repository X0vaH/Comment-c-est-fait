// ---------- Recherche de pièce, en haut du panneau latéral ----------
// Ajouté après panel.js : folds, setFold, setDrawer et narrow viennent de là ; openSheet (sheet.js) ouvre la fiche.
const search = legendPanel.querySelector(".sb-search");
const noMatch = legendPanel.querySelector(".sb-search-none");
// Minuscules sans accents ; le trait d'union compte comme une espace
const norm = (s) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/-/g, " ");
const names = new Map(buttons.map((b) => [b, norm(`${D.parts[b.dataset.part].fr}\n${D.parts[b.dataset.part].en}`)]));
const matches = () => (search.value.trim() ? buttons.filter((b) => !b.closest("li").hidden) : []);

// Champ vide : toutes les pièces, listes repliées. Sinon : les pièces trouvées, leurs listes dépliées.
function filter() {
  const q = norm(search.value.trim());
  for (const b of buttons) b.closest("li").hidden = !names.get(b).includes(q);
  let found = 0;
  for (const fold of folds) {
    const section = fold.closest(".sb-sys");
    const n = section.querySelectorAll("li:not([hidden])").length;
    section.hidden = !n;
    setFold(fold, !!q && n > 0);
    found += n;
  }
  noMatch.textContent = found ? "" : D.store ? "Aucune pièce" : "Aucun élément";
}
search.addEventListener("input", filter);

// ↓ et ↑ parcourent les résultats, Entrée ouvre la fiche, Échap efface.
legendPanel.addEventListener("keydown", (e) => {
  const list = matches();
  const i = list.indexOf(document.activeElement);
  if (e.key === "Escape" && search.value) {
    search.value = "";
    filter();
    search.focus();
  } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && (e.target === search || i >= 0)) {
    const next = e.key === "ArrowDown" ? Math.min(i + 1, list.length - 1) : i - 1;
    (next < 0 ? search : list[next])?.focus();
  } else if (e.key === "Enter" && e.target === search) {
    if (list.length) openSheet(list[0].dataset.part, list[0]);
  } else return;
  e.preventDefault();
  e.stopPropagation(); // Échap n'atteint pas la fiche ouverte (sheet.js)
});

// « / » amène au champ, sauf pendant la saisie.
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select")) return;
  e.preventDefault();
  if (narrow.matches) setDrawer(true);
  search.focus();
});
