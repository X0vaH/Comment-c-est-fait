// Jeux d'icônes au choix dans Paramètres : un dessin de 64 × 64 par appli, rangé sous son id. Une appli absente d'un jeu garde
// l'icône de son app.mjs.
import objets from "./objets.mjs";
import plat from "./plat.mjs";
import { DEFS } from "./tools.mjs";
import tuiles from "./tuiles.mjs";
import verre from "./verre.mjs";

export const ICON_SETS = { objets, tuiles, plat, verre };
export const ICON_NAMES = { origine: "D'origine", objets: "Objets démontables", tuiles: "Tuiles brillantes", plat: "Plat à tranche", verre: "Verre teinté" };
export const ICON_DEFS = DEFS.join("");
