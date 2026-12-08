// ---------- Masquer / afficher, et vue éclatée ----------
// Ajouté après zoom.js. Un seul état : les ids masqués ; « système masqué » = toutes ses pièces le sont.
const hidden = new Set();
const showAll = document.querySelector("[data-show-all]");
const explodeButton = document.querySelector("[data-explode]");
const ORDER = [...car.querySelectorAll(".it")]; // ordre de peinture de la vue assemblée

const pressed = (ids) => {
  const n = ids.filter((id) => hidden.has(id)).length;
  return n === 0 ? "false" : n === ids.length ? "true" : "mixed";
};
function mark(button) {
  const { hide, hideSys } = button.dataset;
  const state = pressed(hide ? [hide] : idsOf(hideSys));
  button.setAttribute("aria-pressed", state);
  button.closest(".sb-row")?.toggleAttribute("data-off", state === "true");
}
function paint() {
  for (const el of ORDER) el.toggleAttribute("data-off", hidden.has(el.dataset.p));
  document.querySelectorAll("[data-hide], [data-hide-sys]").forEach(mark);
  showAll.disabled = !hidden.size;
  hover = null;
  select(null);
}
// Bouton de la fiche (sheet.js)
function hideButton(id) {
  const b = make("button", "sb-sheet-hide");
  b.type = "button";
  b.dataset.hide = id;
  b.append(document.querySelector(`.sb-legend [data-hide="${id}"] svg`).cloneNode(true), "Masquer cette pièce");
  b.setAttribute("aria-pressed", hidden.has(id));
  return b;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-hide], [data-hide-sys]");
  if (!b) return;
  const ids = b.dataset.hide ? [b.dataset.hide] : idsOf(b.dataset.hideSys);
  const off = pressed(ids) !== "true";
  for (const id of ids) hidden[off ? "add" : "delete"](id);
  paint();
});
showAll.addEventListener("click", () => {
  hidden.clear();
  paint();
  explodeButton.focus({ preventScroll: true }); // le bouton désactivé perdrait le focus
});

explodeButton.addEventListener("click", () => {
  exploded = !exploded;
  explodeButton.setAttribute("aria-pressed", exploded);
  view.toggleAttribute("data-exploded", exploded);
  document.querySelector("[data-note]").hidden = !exploded;
  car.append(...(exploded ? [...ORDER].sort((a, b) => a.dataset.z - b.dataset.z) : ORDER));
  car.getBoundingClientRect(); // recalcul du style avant de déplacer : sinon la réinsertion annule la transition
  for (const el of ORDER) el.style.translate = exploded ? shiftOf(el).map((v) => `${v}px`).join(" ") : "";
  animate(refit(), 600);
});
