// Ce que data/ sait d'une configuration, prêt à afficher sous le résultat du NIV : huiles et liquides, rappels en français.
import { getRecalls, getSpecs } from "../services/specs.mjs";

const FLUIDS = {
  engine_oil: "Huile moteur",
  cvt_fluid: "Huile de transmission CVT",
  front_differential: "Différentiel avant",
  rear_differential: "Différentiel arrière",
  coolant: "Liquide de refroidissement",
  brake_fluid: "Liquide de frein",
  ac: "Climatisation",
  fuel_tank: "Réservoir d'essence",
};
const SUFFIX = { capacity_with_filter: " avec filtre", capacity_without_filter: " sans filtre", capacity_total: " au total (moteur à sec)" };

const publishers = (list) => [...new Set(list.map((s) => s.source?.publisher).filter(Boolean))].join(", ");
const latest = (list) => list.map((s) => s.verified_on).filter(Boolean).sort().at(-1);
const text = (s) => {
  const field = s.key.split(".")[1];
  const value = typeof s.value === "number" ? s.value.toLocaleString("fr-CA") : s.value;
  return `${value}${s.unit ? " " + s.unit : ""}${SUFFIX[field] ?? ""}${s.confidence === "à confirmer" ? " (à confirmer)" : ""}`;
};

export function detailsOf(config) {
  const specs = getSpecs(config.id).filter((s) => FLUIDS[s.key.split(".")[0]]);
  const recalls = getRecalls(config.id);
  const known = specs.filter((s) => s.value !== null && !s.key.endsWith("part_number"));
  return {
    variant: [config.engine, config.transmission, config.drive].filter(Boolean).join(", "),
    fluids: Object.entries(FLUIDS).map(([group, label]) => [label, known.filter((s) => s.key.startsWith(group + ".")).map(text).join(" · ")]),
    fluidsSource: known.length ? `Source : ${publishers(known)}, relevé le ${latest(known)}` : "Aucune source enregistrée",
    recalls: recalls.map((r) => [`${r.number} (${r.date})`, r.fr.replace(" ; aucune pièce dessinée ne correspond", "")]),
    recallsSource: recalls.length ? `Source : ${publishers(recalls)}, relevé le ${latest(recalls)}. Pour le modèle, pas pour ta voiture` : "",
  };
}
