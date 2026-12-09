// File d'attente des véhicules : motif -> vPIC -> véhicule déjà là, ou ajouté « en préparation ».
// Seule la configuration identifiée est écrite : ni NIV, ni motif, ni numéro de série.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { decodedFields, matchConfigurations } from "./identify.mjs";
import { decodePattern } from "./vpic.mjs";
import { loadConfigurations } from "./specs.mjs";

// Ce que l'utilisateur peut préciser quand vPIC ne le dit pas. Formats courts : aucun NIV n'y entre.
export const CHOICES = {
  transmission: /^(CVT|manual|automatic)$/,
  drive: /^(AWD|FWD|RWD)$/,
  body: /^(sedan|hatchback|wagon)$/,
  engine: /^[A-Z0-9.-]{2,10}$/i,
  market: /^[A-Z]{2}$/,
};
export const FIELDS = ["trim", "body", "market", "engine", "displacement_l", "transmission", "drive"];
const BODY_FR = { sedan: "berline", hatchback: "à hayon", wagon: "familiale" };

const slugify = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const unique = (base, taken) => {
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
};
// vPIC écrit les marques en majuscules ; les sigles courts (BMW, GMC) restent tels quels.
const brand = (make) => (make === make.toUpperCase() && make.length > 3 ? make.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()) : make);
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

function entryOf(c, slug) {
  const name = [c.make, c.model, c.year, BODY_FR[c.body]].filter(Boolean).join(" ");
  const engine = [c.engine, c.displacement_l && `${c.displacement_l.toFixed(1).replace(".", ",")} L`, c.transmission].filter(Boolean);
  return {
    slug,
    titre: name,
    title: [c.year, c.make, c.model, c.body].filter(Boolean).join(" "),
    annee: c.year,
    marque: c.make,
    modele: c.model,
    moteur: engine.join(" · ") || "motorisation à confirmer",
    statut: "en préparation",
    configuration: c.id,
    resume_fr: "Dans la file : l'anatomie et les spécifications restent à préparer.",
    resume_en: "Queued: drawing and specifications still to be prepared.",
  };
}

// status : "unknown" (rien d'écrit), "published", "already_queued" ou "queued".
export async function queueVehicle(pattern, { root, choices = {}, ...decodeOptions }) {
  for (const [key, value] of Object.entries(choices)) {
    if (!CHOICES[key]?.test(value)) throw new Error(`Valeur non reconnue pour --${key}.`);
  }
  const raw = await decodePattern(pattern, decodeOptions);
  if (!raw.Make || !raw.Model || !Number(raw.ModelYear)) return { status: "unknown" };

  const found = decodedFields(raw);
  for (const [key, value] of Object.entries(choices)) {
    if (found[key] && found[key].toLowerCase() !== value.toLowerCase()) {
      throw new Error(`vPIC indique « ${found[key]} » pour --${key} : vérifie le NIV ou retire l'option.`);
    }
  }
  const known = { ...found, ...choices };

  const listPath = join(root, "creations", "creations.json");
  const vehicles = JSON.parse(readFileSync(listPath, "utf8"));
  const dir = join(root, "data", "configurations");
  mkdirSync(dir, { recursive: true });
  const configurations = loadConfigurations(join(root, "data"));
  const vehicleOf = (c) => vehicles.find((v) => v.configuration === c.id || v.slug === c.drawing);
  const matches = matchConfigurations(raw, configurations).filter((c) =>
    Object.entries(choices).every(([key, value]) => c[key] == null || String(c[key]).toLowerCase() === value.toLowerCase()),
  );
  const missing = FIELDS.filter((key) => key !== "trim" && known[key] === undefined);
  const gaps = (c) => FIELDS.filter((key) => key !== "trim" && c[key] == null);

  const published = matches.filter((c) => vehicleOf(c)?.statut === "publié");
  if (published.length) {
    // Champs de la fiche existante que ce NIV n'a pas permis de vérifier.
    return { status: "published", vehicles: published.map(vehicleOf), configurations: published, unconfirmed: missing };
  }

  let configuration = matches.find(vehicleOf) ?? matches[0];
  const existed = Boolean(configuration);
  if (configuration) {
    // Complète les trous avec ce qui vient d'être appris, sans rien écraser.
    const added = Object.keys(known).filter((key) => configuration[key] == null && known[key] !== undefined);
    if (added.length) {
      const provided = added.filter((key) => key in choices);
      configuration = { ...configuration, ...Object.fromEntries(added.map((key) => [key, known[key]])) };
      if (provided.length) configuration.user_provided = [...(configuration.user_provided ?? []), ...provided];
      write(join(dir, `${configuration.id}.json`), configuration);
    }
  } else {
    const make = brand(raw.Make);
    const year = Number(raw.ModelYear);
    const parts = [make, raw.Model, year, known.body, known.engine, known.displacement_l && `${known.displacement_l}l`, known.transmission, known.drive, known.market];
    const id = unique(slugify(parts.filter(Boolean).join(" ")), configurations.map((c) => c.id));
    configuration = {
      id, make, model: raw.Model, year,
      ...Object.fromEntries(FIELDS.map((key) => [key, known[key] ?? null])),
      drawing: null,
      ...(Object.keys(choices).length && { user_provided: Object.keys(choices) }),
    };
    write(join(dir, `${id}.json`), configuration);
  }

  let vehicle = vehicleOf(configuration);
  const queued = existed && Boolean(vehicle);
  if (!vehicle) {
    const slug = unique(slugify(`${configuration.model} ${configuration.year}`), vehicles.map((v) => v.slug));
    vehicle = entryOf(configuration, slug);
    vehicles.push(vehicle);
    write(listPath, vehicles);
  } else if (vehicle.configuration === configuration.id && vehicle.statut !== "publié") {
    const { moteur } = entryOf(configuration, vehicle.slug);
    if (vehicle.moteur !== moteur) {
      vehicle.moteur = moteur;
      write(listPath, vehicles);
    }
  }
  return { status: queued ? "already_queued" : "queued", vehicles: [vehicle], configurations: [configuration], unconfirmed: gaps(configuration) };
}
