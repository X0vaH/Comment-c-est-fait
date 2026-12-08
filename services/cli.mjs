// Usage : npm run vin   (le NIV est demandé, ou lu sur l'entrée standard) ; npm run vin -- <NIV> reste accepté.
// N'écrit ni n'affiche jamais le NIV complet.
import { fileCache } from "./cache.mjs";
import { identify } from "./identify.mjs";
import { readVin } from "./read-vin.mjs";
import { getRecalls, getSpecs, loadConfigurations } from "./specs.mjs";

const STATUS = {
  complete: "configuration complète",
  no_specs: "identifié, sans fiche technique",
  no_drawing: "identifié, sans anatomie",
  unknown: "véhicule non reconnu",
};

try {
  const vin = process.argv[2] ?? (await readVin());
  if (!vin) throw new Error("Usage : node services/cli.mjs <NIV>");
  const result = await identify(vin, { cache: fileCache() });
  const { make, model, year } = result.decoded;
  console.log(`Motif : ${result.pattern}`);
  console.log(`Véhicule : ${[make, model, year || ""].filter(Boolean).join(" ") || "?"}`);
  console.log(`État : ${STATUS[result.status]}`);
  if (result.candidates.length > 1) console.log("Plusieurs configurations possibles : à confirmer.");

  for (const c of loadConfigurations().filter((c) => result.candidates.includes(c.id))) {
    const traits = [c.engine, c.displacement_l && `${c.displacement_l} L`, c.transmission, c.drive, c.body, c.market && `marché ${c.market}`];
    console.log(`\n${c.id}\n  ${traits.filter(Boolean).join(", ")}`);
    for (const s of getSpecs(c.id)) {
      const value = s.value === null ? "indisponible" : [s.value, s.unit].filter((v) => v !== null).join(" ");
      const source = s.source ? ` [${s.confidence} ; ${s.source.publisher} ; vérifié le ${s.verified_on}]` : "";
      console.log(`  ${s.key} : ${value}${source}`);
    }
    for (const r of getRecalls(c.id)) {
      console.log(`  rappel ${r.number} (${r.date}) : ${r.fr} [${r.source?.publisher} ; vérifié le ${r.verified_on}]`);
    }
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
