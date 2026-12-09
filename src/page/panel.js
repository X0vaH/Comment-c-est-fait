// ---------- Panneau latéral : systèmes repliables, et tiroir sous 900 px ----------
// Ajouté après visibility.js dans le même module. closeDrawer() est aussi appelé par sheet.js.
const legendPanel = document.querySelector(".sb-legend");
const drawerButton = document.querySelector(".sb-drawer");
// Derrière le tiroir : inertes tant qu'il est ouvert (pas .sb-work, qui le contient).
const behind = [...document.querySelectorAll("nav.nv, .sb .iso-plate, .px, .niv, footer.ft")];
const folds = [...legendPanel.querySelectorAll(".sb-fold")];
const narrow = matchMedia("(max-width: 899px)");

function setFold(button, open) {
  button.setAttribute("aria-expanded", open);
  document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
}
for (const b of folds) b.addEventListener("click", () => setFold(b, b.getAttribute("aria-expanded") !== "true"));

const drawerOpen = () => legendPanel.hasAttribute("data-open");
function setDrawer(open) {
  legendPanel.toggleAttribute("data-open", open);
  document.body.toggleAttribute("data-drawer", open); // bloque le défilement de la page, sous 900 px seulement (CSS)
  drawerButton.setAttribute("aria-expanded", open);
  for (const el of behind) el.inert = open;
}
function closeDrawer() {
  if (drawerOpen()) setDrawer(false);
}
const dismissDrawer = () => {
  closeDrawer();
  drawerButton.focus({ preventScroll: true });
};
drawerButton.addEventListener("click", () => {
  setDrawer(!drawerOpen());
  if (drawerOpen()) legendPanel.querySelector(".sb-drawer-close").focus({ preventScroll: true });
});
legendPanel.querySelector(".sb-drawer-close").addEventListener("click", dismissDrawer);
document.querySelector(".sb-backdrop").addEventListener("click", dismissDrawer);
// En capture : Échap ferme d'abord le tiroir, pas la fiche derrière (sheet.js).
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Escape" || !drawerOpen() || !narrow.matches) return;
    if (search.value && legendPanel.contains(e.target)) return; // Échap efface d'abord la recherche (search.js)
    e.preventDefault();
    e.stopPropagation();
    dismissDrawer();
  },
  true,
);
// Au passage de 900 px, un élément qui disparaît ne laisse pas le focus sur la page.
narrow.addEventListener("change", () => {
  const a = document.activeElement;
  closeDrawer();
  if (narrow.matches) {
    if (legendPanel.contains(a)) drawerButton.focus({ preventScroll: true });
  } else if (a === drawerButton || a.matches(".sb-drawer-close")) search.focus({ preventScroll: true });
});
