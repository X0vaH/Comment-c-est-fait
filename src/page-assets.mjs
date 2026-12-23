// CSS et JavaScript d'une page de création, concaténés dans la page.
// L'ordre des fichiers compte : ils partagent une même portée (svg, car, stage, D viennent de live.js, lu avant sheet.js, etc.).
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PAGE = join(dirname(fileURLToPath(import.meta.url)), "page");
const read = (name) => readFileSync(join(PAGE, name), "utf8");

// Scripts toujours présents, dans l'ordre de concaténation ; flows.js suit quand la création a des parcours.
export const PAGE_SCRIPTS = ["frames.js", "live.js", "sheet.js", "zoom.js", "visibility.js", "panel.js", "search.js"];

export function pageCss({ isIso, shop }) {
  return ["nav.css", "page.css", ...(isIso ? [] : ["body.css"]), ...(shop ? ["shop.css"] : []), "frames.css"].map(read).join("");
}

// Remplace les marqueurs de live.js : données de la page, puis les fonctions du modèle (recopiées telles quelles).
export function pageScript({ flows, data, pinOf, drive, motion, readout }) {
  const files = [...PAGE_SCRIPTS, ...(flows ? ["flows.js"] : [])];
  return files
    .map(read)
    .join("\n")
    .replace("__DATA__", () => JSON.stringify(data).replace(/</g, "\\u003c"))
    .replace("__PIN__", () => pinOf?.toString() ?? "null")
    .replace("__DRIVE__", () => drive?.toString() ?? "null")
    .replace("__MOTION__", () => motion?.toString() ?? "null")
    .replace("__READOUT__", () => readout?.toString() ?? "null");
}
