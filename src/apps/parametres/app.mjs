import { ICON_NAMES, ICON_SETS } from "../../icons/index.mjs";
import { STYLES } from "../../styles.mjs";

const choice = (name, value, text) => `<label><input type="radio" name="${name}" value="${value}"> ${text}</label>`;
// Aperçu d'un jeu : trois de ses icônes
const sample = (set) => (ICON_SETS[set] ? ["creations", "echecs", "donjon"].map((id) => `<svg class="ic-${set}" viewBox="0 0 64 64" aria-hidden="true">${ICON_SETS[set][id]}</svg>`).join("") : "");

export default {
  order: 90,
  name: "Paramètres",
  width: 600,
  icon: `<path d="M20 4h8l1 6 4 2 6-3 4 7-5 4v8l5 4-4 7-6-3-4 2-1 6h-8l-1-6-4-2-6 3-4-7 5-4v-8l-5-4 4-7 6 3 4-2z" fill="url(#g-grey)" stroke="#6d6a5c"/><circle cx="24" cy="24" r="7" fill="url(#g-blue)" stroke="#274a86"/>`,
  html: () => `<fieldset><legend>Style du bureau</legend>${STYLES.map((s) => choice("style", s.id, s.name)).join("")}</fieldset><fieldset class="dk-sets"><legend>Icônes</legend>${choice("icons", "", "Celles du style")}${Object.entries(ICON_NAMES).map(([set, name]) => choice("icons", set, `${name} ${sample(set)}`)).join("")}</fieldset><fieldset><legend>Couleur de la barre des tâches</legend><label><input type="color"> Choisir une couleur</label><button type="button" class="dk-btn" data-color-reset>Couleur d'origine</button></fieldset>`,
};
