// Usage : npm run add   (le NIV est demandé) ; options : --transmission, --drive, --body, --engine, --market.
// N'écrit ni n'affiche jamais le NIV. MYCAR_ROOT : autre racine du projet (tests).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildGallery } from "../src/gallery.mjs";
import { fileCache } from "./cache.mjs";
import { CHOICES, queueVehicle } from "./queue.mjs";
import { readVin } from "./read-vin.mjs";
import { vinPattern } from "./vin.mjs";

const USAGE = `Usage : npm run add   (le NIV est demandé, ne le mets pas dans la commande)
Options, seulement si tu le sais : npm run add -- --transmission CVT|manual|automatic --drive AWD|FWD|RWD
  --body sedan|hatchback|wagon --engine <code moteur> --market CA`;
const LABELS = { body: "carrosserie", market: "marché", engine: "code moteur", displacement_l: "cylindrée", transmission: "transmission", drive: "rouage (traction)" };

function options() {
  try {
    return parseArgs({ options: Object.fromEntries(Object.keys(CHOICES).map((key) => [key, { type: "string" }])) }).values;
  } catch {
    throw new Error(USAGE); // le message de parseArgs reprendrait l'argument, peut-être un NIV
  }
}

// Ouvre Claude Code pour dessiner le véhicule. Seul le slug lui est transmis, jamais le NIV.
// Au terminal seulement : une exécution par un script ou un test ne lance rien.
function draw(slug, root) {
  const request = `Construis le vehicule ${slug} de la file en suivant creations/README.md.`;
  if (process.stdin.isTTY && process.stdout.isTTY) {
    console.log("\nOuverture de Claude Code pour dessiner le véhicule (/exit pour quitter)...\n");
    // Un shell pour trouver claude.cmd sous Windows ; le slug ne contient que [a-z0-9-].
    if (spawnSync(`claude "${request}"`, { cwd: root, shell: true, stdio: "inherit" }).status === 0) return;
  }
  console.log(`\nPour le dessiner, dans Claude Code : « ${request} »`);
}

try {
  const root = process.env.MYCAR_ROOT || fileURLToPath(new URL("..", import.meta.url));
  const choices = { ...options() };
  const vin = await readVin();
  if (!vin) throw new Error(USAGE);
  const result = await queueVehicle(vinPattern(vin), { root, choices, cache: fileCache(join(root, ".cache", "vin")) });

  if (result.status === "unknown") throw new Error("Véhicule non reconnu par vPIC : rien n'a été ajouté.");
  const names = result.vehicles.map((v) => `${v.titre} (${v.slug})`).join(", ");
  if (result.status === "published") {
    console.log(`Déjà construit : ${names}.`);
    for (const v of result.vehicles) console.log(`  docs/${v.slug}/index.html`);
  } else {
    console.log(result.status === "queued" ? `Ajouté à la file (en préparation) : ${names}.` : `Déjà dans la file : ${names}.`);
    console.log(`Configuration : data/configurations/${result.configurations[0].id}.json`);
    if (existsSync(join(root, "src/page/gallery.css"))) {
      const creations = JSON.parse(readFileSync(join(root, "creations/creations.json"), "utf8"));
      for (const theme of ["light", "dark"]) buildGallery({ root, creations, theme });
      console.log("Galerie mise à jour : docs/index.html");
    }
  }
  const unknown = result.unconfirmed.map((key) => LABELS[key]);
  if (unknown.length) {
    console.log(`\nvPIC ne permet pas de déterminer : ${unknown.join(", ")}. Rien n'a été deviné.`);
    const options = result.unconfirmed.filter((key) => CHOICES[key]).map((key) => `--${key}`);
    if (options.length) {
      const why = result.status === "published" ? "Si ta voiture diffère de la fiche existante, relance avec" : "Si tu le sais, relance avec";
      console.log(`${why} : ${options.join(", ")}.`);
    }
  }
  if (result.status !== "published") draw(result.vehicles[0].slug, root);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
