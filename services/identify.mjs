// NIV -> motif -> vPIC -> configurations possibles, au format du contrat.
import { vinPattern } from "./vin.mjs";
import { decodePattern } from "./vpic.mjs";
import { matchConfigurations } from "./match.mjs";
import { getSpecs, loadConfigurations } from "./specs.mjs";

export { decodedFields, matchConfigurations } from "./match.mjs";

export const identify = async (vin, options) => identifyPattern(vinPattern(vin), options);

export async function identifyPattern(pattern, options = {}) {
  const { configurations = loadConfigurations(), ...decodeOptions } = options;
  const raw = await decodePattern(pattern, decodeOptions);
  const decoded = { make: raw.Make ?? "", model: raw.Model ?? "", year: Number(raw.ModelYear) || 0 };
  if (!decoded.make || !decoded.model || !decoded.year) return { pattern, decoded, status: "unknown", candidates: [] };

  const matches = matchConfigurations(raw, configurations);
  const documented = matches.filter((c) => getSpecs(c.id).some((s) => s.value !== null));
  const status = !documented.length ? "no_specs" : documented.some((c) => c.drawing) ? "complete" : "no_drawing";
  return { pattern, decoded, status, candidates: matches.map((c) => c.id) };
}
