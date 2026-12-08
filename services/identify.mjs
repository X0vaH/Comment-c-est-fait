// NIV -> motif -> vPIC -> configurations possibles, au format du contrat.
import { vinPattern } from "./vin.mjs";
import { decodePattern } from "./vpic.mjs";
import { getSpecs, loadConfigurations } from "./specs.mjs";

const BODY = { "Sedan/Saloon": "sedan", "Hatchback/Liftback/Notchback": "hatchback", Wagon: "wagon" };
const TRANSMISSION = [[/CVT/, "CVT"], [/^Manual/, "manual"], [/^Automatic/, "automatic"]];
const DRIVE = [[/^AWD/, "AWD"], [/^FWD/, "FWD"], [/^RWD/, "RWD"]];
const lookup = (table, text) => table.find(([re]) => re.test(text ?? ""))?.[1];
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

// Ce que vPIC dit de la configuration, aux noms du contrat ; un champ absent reste absent.
export function decodedFields(raw) {
  const fields = {
    trim: raw.Trim || undefined,
    body: BODY[raw.BodyClass] ?? (raw.BodyClass || undefined),
    displacement_l: raw.DisplacementL ? Math.round(raw.DisplacementL * 10) / 10 : undefined,
    transmission: lookup(TRANSMISSION, raw.TransmissionStyle),
    drive: lookup(DRIVE, raw.DriveType),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

// Un champ absent de vPIC n'exclut rien ; un champ contradictoire exclut la configuration.
export function matchConfigurations(raw, configurations) {
  const { trim, ...found } = decodedFields(raw);
  return configurations.filter(
    (c) =>
      same(c.make, raw.Make) &&
      same(c.model, raw.Model) &&
      c.year === Number(raw.ModelYear) &&
      Object.entries(found).every(([key, value]) => c[key] == null || same(c[key], value)),
  );
}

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
