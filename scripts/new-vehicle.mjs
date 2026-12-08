// Gabarit d'un nouveau véhicule : npm run new-vehicle -- <slug> "<Titre>"
// Crée vehicles/<slug>/ (model.mjs, geometry/caisse.mjs, parts/) et ajoute l'entrée « en préparation » à vehicles/vehicles.json.
// Pour un véhicule de la file (npm run add), le titre est facultatif et l'entrée existante est gardée.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIST = join(ROOT, "vehicles", "vehicles.json");
const [slug, givenTitle] = process.argv.slice(2);
const fail = (msg) => {
  console.error(msg);
  process.exit(1);
};
if (!slug) fail('usage : npm run new-vehicle -- <slug> "<Titre>"   (ex. : npm run new-vehicle -- civic-2019 "Honda Civic 2019")');
if (!/^[a-z0-9-]+$/.test(slug)) fail(`slug invalide : « ${slug} » (minuscules, chiffres et tirets seulement)`);
const vehicles = JSON.parse(readFileSync(LIST, "utf8"));
const dir = join(ROOT, "vehicles", slug);
// Un véhicule de la file (npm run add) a déjà son entrée, mais pas encore son dossier.
const queued = vehicles.find((v) => v.slug === slug);
if (existsSync(dir) || (queued && queued.statut === "publié")) fail(`le véhicule « ${slug} » existe déjà`);
const titre = givenTitle ?? queued?.titre;
if (!titre) fail('titre manquant : npm run new-vehicle -- <slug> "<Titre>"');
const year = Number((titre.match(/\b(19|20)\d{2}\b/) ?? slug.match(/\b(19|20)\d{2}\b/) ?? [])[0]) || null;
const json = (v) => JSON.stringify(v, null, 2) + "\n";
const files = {
  "model.mjs": `// Modèle vrai : ${titre.replace(/\s+/g, " ")}. Unités du dessin : 1 unité = 10 mm. Remplacer chaque valeur par la vraie (fiche du constructeur).

export const CAR = {
  length: 450, // longueur hors tout, 4 500 mm
  width: 180, // largeur, 1 800 mm
  height: 145, // hauteur, 1 450 mm
  wheelbase: 265, // empattement, 2 650 mm
  trackFront: 154, // voie avant
  trackRear: 154, // voie arrière
  overhangFront: 90, // porte-à-faux avant
  clearance: 15, // garde au sol
  curbKg: 0, // masse à vide
};

export const ENGINE = { code: "", idle: 750 };
export const DRIVE = {};
export const TIRE = { size: "", radius: 32, rim: 20, width: 21 }; // rayon, jante et largeur en unités du dessin

// Plan de conduite : accélérateur t ∈ [0, 1] → régime, vitesse, rapport (affiché sous la figure). À écrire.
export function drive(t) {
  return { kmh: 0, rpm: 750 + 0 * t, ratio: 1, wheelRpm: 0, slip: false };
}

// Position de l'axe de piston (pistons animés) : seulement si la géométrie en dessine.
export function pinOf(theta) {
  return 0 * theta;
}

// ---------- Assemblage et page (lus par build.mjs) ----------
// Modules de geometry/ dans l'ordre d'appel : cet ordre fixe les noms des éléments, ne plus le changer une fois publié.
export const GEOMETRY = ["caisse"];

// Pièces non vendues en magasin (fiches avec shops: null).
export const UNSOLD = ["floor"];

export const FIGURE = {
  title: ${JSON.stringify(`${titre} · anatomie`)},
  corner: ${JSON.stringify(titre)},
  footprint: { x: -CAR.length / 2, y: -CAR.width / 2, w: CAR.length, d: CAR.width, r: 30 },
  label: ${JSON.stringify(`${titre} en isométrique : figure en préparation.`)},
  caption: ${JSON.stringify(`${titre} : figure en préparation.`)},
};
`,
  "geometry/caisse.mjs": `// Caisse : pour commencer, un simple plancher posé au sol. Remplacer par le vrai dessin.
// Outils de forme dans ctx (src/ctx.mjs) : box, cylV, turned, prism, rod, route… ; voir vehicles/impreza-2013/geometry/.
import * as k from "../../../kit/iso-kit.mjs";
import * as A from "../../../kit/audit.mjs";
import { CAR } from "../model.mjs";

export function build(ctx) {
  const { P, S, put } = ctx;
  const x = CAR.length / 2 - 20;
  const y = CAR.width / 2 - 10;
  const plan = { x: -x, y: -y, w: 2 * x, d: 2 * y, r: 4 };
  // Posé au sol (ground: true) : l'audit en fait l'appui des pièces qu'on posera dessus.
  put("floor", [0, 0, 1.5], S(k.slabOf(plan, 0, 3, P, 3, 0.4), { tone: "hi" }), [{ ...A.slab(plan, 0, 3, {}, 3), ground: true }]);
}
`,
  "parts/_systems.json": json({
    body: {
      fr: "Caisse",
      en: "Body",
      role_fr: "La caisse porte tout le reste : plancher, longerons et traverses forment la structure sur laquelle tout se fixe.",
      role_en: "The body carries everything else: floor, rails and crossmembers form the structure everything bolts to.",
    },
  }),
  "parts/_order.json": json(["floor"]),
  "parts/body.json": json({
    floor: {
      fr: "Plancher",
      en: "Floor pan",
      sys: "body",
      role_fr: "Le plancher est la grande tôle du bas de la caisse ; les sièges, les rails et le réservoir s'y fixent.",
      role_en: "The floor pan is the large bottom panel of the body; seats, rails and the tank attach to it.",
      specs: ["À compléter"],
      shops: null,
    },
  }),
};
for (const [name, text] of Object.entries(files)) {
  mkdirSync(dirname(join(dir, name)), { recursive: true });
  writeFileSync(join(dir, name), text);
}
if (!queued) vehicles.push({
  slug,
  titre,
  title: titre,
  annee: year,
  marque: "",
  modele: "",
  moteur: "à compléter",
  statut: "en préparation",
  resume_fr: "Figure en préparation.",
  resume_en: "Drawing in progress.",
});
writeFileSync(LIST, json(vehicles));
console.log(`créé vehicles/${slug}/ (${Object.keys(files).join(", ")}) ; ${queued ? "entrée de la file conservée" : "ajouté à vehicles/vehicles.json (en préparation)"}`);
console.log(`ensuite : node build.mjs --light --vehicle ${slug}, puis vehicles/README.md`);
