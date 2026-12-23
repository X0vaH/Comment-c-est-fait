// Valide creations/creations.json et le model.mjs de chaque création, avec un message par erreur qui nomme le fichier.
// node scripts/validate-creations.mjs [slug]   (sans slug : toutes les créations)
// Appelé aussi par build.mjs avant de dessiner : un champ mal écrit s'arrête ici, pas au milieu du dessin.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const STATUTS = ["publié", "en préparation"];
const LIST = "creations/creations.json";

const isStr = (v) => typeof v === "string" && v.trim() !== "";
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

// Liste creations.json : un tableau d'objets au slug unique, statut connu, date de création au bon format.
export function validateList(list) {
  const errors = [];
  const err = (msg) => errors.push(`${LIST}: ${msg}`);
  if (!Array.isArray(list)) return [`${LIST}: doit être un tableau`];
  const seen = new Set();
  list.forEach((v, i) => {
    const at = `[${i}]${isStr(v?.slug) ? ` (${v.slug})` : ""}`;
    if (!v || typeof v !== "object") return err(`${at} doit être un objet`);
    if (!isStr(v.slug) || !/^[a-z0-9-]+$/.test(v.slug)) err(`${at} slug absent ou invalide (minuscules, chiffres et tirets)`);
    else if (seen.has(v.slug)) err(`${at} slug en double`);
    else seen.add(v.slug);
    if (!STATUTS.includes(v.statut)) err(`${at} statut « ${v.statut} » inconnu (attendu : ${STATUTS.join(" ou ")})`);
    for (const f of ["titre", "title", "resume_fr", "resume_en"]) if (!isStr(v[f])) err(`${at} champ « ${f} » absent ou vide`);
    if (v.type !== undefined && !isStr(v.type)) err(`${at} « type » doit être un texte`);
    if (v.annee != null && !Number.isInteger(v.annee)) err(`${at} « annee » doit être un entier`);
    // Les entrées « en préparation » (file des véhicules) n'ont pas encore de date : elle vient à la publication.
    if (v.cree === undefined ? v.statut === "publié" : !/^\d{4}-\d{2}-\d{2}$/.test(v.cree)) err(`${at} « cree » absent ou mal formé (AAAA-MM-JJ)`);
  });
  return errors;
}

// model.mjs d'une création : exports obligatoires selon qu'elle est isométrique ou en planches, et fichiers référencés.
export function validateModel(slug, model, root = ROOT) {
  const errors = [];
  const at = `creations/${slug}/model.mjs`;
  const err = (msg) => errors.push(`${at}: ${msg}`);
  const dir = join(root, "creations", slug);

  if (!Array.isArray(model.GEOMETRY) || !model.GEOMETRY.length || !model.GEOMETRY.every(isStr)) err("GEOMETRY doit être une liste de noms de modules");
  else for (const name of model.GEOMETRY) if (!existsSync(join(dir, "geometry", `${name}.mjs`))) err(`GEOMETRY : creations/${slug}/geometry/${name}.mjs est absent`);

  const F = model.FIGURE;
  if (!F || typeof F !== "object") err("FIGURE absent");
  else for (const f of ["title", "corner", "label"]) if (!isStr(F[f])) err(`FIGURE.${f} absent ou vide`);

  if (model.PANELS) {
    // Création en planches
    if (!isNum(model.COLUMNS) || model.COLUMNS < 1) err("COLUMNS doit être un nombre positif");
    if (!Array.isArray(model.CELL) || model.CELL.length !== 2 || !model.CELL.every(isNum)) err("CELL doit être [largeur, hauteur]");
    if (!model.SILHOUETTE) err("SILHOUETTE absent");
  } else {
    // Création isométrique : un véhicule donne CAR et TIRE, tout autre sujet donne SIZE.
    const S = model.CAR ?? model.SIZE;
    if (!S || typeof S !== "object") err("CAR (véhicule) ou SIZE { length, width, height } absent");
    else for (const f of model.CAR ? ["length", "width", "wheelbase", "trackFront", "trackRear", "overhangFront"] : ["length", "width", "height"]) if (!isNum(S[f])) err(`${model.CAR ? "CAR" : "SIZE"}.${f} doit être un nombre`);
    const fp = F?.footprint;
    if (!fp || !["x", "y", "w", "d"].every((f) => isNum(fp[f]))) err("FIGURE.footprint { x, y, w, d } absent ou incomplet");
    if (model.CAR && (!model.TIRE || !["radius", "rim", "width"].every((f) => isNum(model.TIRE[f])))) err("TIRE { radius, rim, width } absent ou incomplet");
  }

  if (model.drive !== undefined && typeof model.drive !== "function") err("drive doit être une fonction");
  if (model.pinOf !== undefined && typeof model.pinOf !== "function") err("pinOf doit être une fonction");
  for (const f of ["motion", "readout"]) if (model[f] !== undefined && typeof model[f] !== "function") err(`${f} doit être une fonction`);
  if ((model.motion || model.readout) && !model.drive) err("motion et readout demandent drive");
  if (model.PAINT !== undefined && !(typeof model.PAINT === "object" && Object.values(model.PAINT ?? {}).every(isStr))) err("PAINT doit associer un id de pièce à une couleur");
  // drive et pinOf sont recopiées dans la page par toString() : elles ne doivent rien lire hors d'elles-mêmes.
  if ((model.drive === undefined) !== (model.pinOf === undefined) && model.CAR) err("drive et pinOf vont ensemble");

  if (model.STORES !== undefined && !(Array.isArray(model.STORES) && model.STORES.every((s) => Array.isArray(s) && s.length === 3 && s.every(isStr)))) err("STORES doit être une liste de [clé, nom, domaine]");
  if (model.BUY !== undefined && !(Array.isArray(model.BUY) && model.BUY.every(isStr))) err("BUY doit être une liste d'ids de pièces");
  if (model.WHOLE !== undefined && !(Array.isArray(model.WHOLE) && model.WHOLE.every(isStr))) err("WHOLE doit être une liste d'ids de pièces");
  if (model.FLOWS !== undefined) {
    if (!Array.isArray(model.FLOWS)) err("FLOWS doit être une liste de parcours");
    else model.FLOWS.forEach((fl, i) => {
      if (!isStr(fl?.name) || !Array.isArray(fl.steps) || !fl.steps.every((s) => Array.isArray(s) && isStr(s[0]) && Array.isArray(s[1]))) err(`FLOWS[${i}] doit avoir un nom et des étapes [texte, [ids]]`);
    });
  }

  for (const f of ["_systems.json", "_order.json"]) {
    const path = join(dir, "parts", f);
    if (!existsSync(path)) err(`creations/${slug}/parts/${f} est absent`);
    else {
      try {
        JSON.parse(readFileSync(path, "utf8"));
      } catch (e) {
        errors.push(`creations/${slug}/parts/${f}: JSON invalide (${e.message})`);
      }
    }
  }
  return errors;
}

// Lit et valide la liste, puis le modèle de chaque création publiée (ou seulement `only`). Renvoie { list, errors }.
export async function validateAll(only = null, root = ROOT) {
  let list;
  try {
    list = JSON.parse(readFileSync(join(root, LIST), "utf8"));
  } catch (e) {
    return { list: [], errors: [`${LIST}: JSON invalide (${e.message})`] };
  }
  const errors = validateList(list);
  if (only && !list.some((v) => v?.slug === only)) errors.push(`${LIST}: création inconnue « ${only} » (connues : ${list.map((v) => v?.slug).join(", ")})`);
  for (const v of list) {
    if (only ? v.slug !== only : v.statut !== "publié") continue;
    const file = join(root, "creations", String(v.slug), "model.mjs");
    if (!existsSync(file)) {
      errors.push(`creations/${v.slug}/model.mjs est absent`);
      continue;
    }
    try {
      errors.push(...validateModel(v.slug, await import(pathToFileURL(file).href), root));
    } catch (e) {
      errors.push(`creations/${v.slug}/model.mjs: ne se charge pas (${e.message})`);
    }
  }
  return { list, errors };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { errors } = await validateAll(process.argv[2] ?? null);
  if (errors.length) {
    console.error(errors.map((e) => `✗ ${e}`).join("\n"));
    console.error(`\n${errors.length} erreur(s)`);
    process.exit(1);
  }
  console.log("OK creations.json et model.mjs valides");
}
