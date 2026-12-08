// Comparaison d'une réponse vPIC avec les configurations. Sans import : src/gallery.mjs insère aussi ce fichier dans la page.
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
