// Serveur MCP local (stdio, JSON-RPC 2.0, une ligne par message), en lecture seule, par-dessus services/.
// Seul le protocole sort sur stdout. Aucun message ne reprend une entrée reçue (elle peut contenir un NIV).
// MYCAR_VIN_CACHE : dossier du cache des décodages (facultatif).
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileCache } from "../services/cache.mjs";
import { identifyPattern } from "../services/identify.mjs";
import { getRecalls, getSpecs, loadConfigurations } from "../services/specs.mjs";
import { normalizeVin, vinPattern } from "../services/vin.mjs";

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const PATTERN = /^[A-HJ-NPR-Z0-9]{8}\*[A-HJ-NPR-Z0-9]{2}$/;
const cache = fileCache(process.env.MYCAR_VIN_CACHE || undefined);

class ToolError extends Error {}

function configuration(id) {
  const found = loadConfigurations().find((c) => c.id === id);
  if (!found) {
    const ids = loadConfigurations().map((c) => c.id).join(", ");
    throw new ToolError(`Configuration inconnue. Disponibles : ${ids}.`);
  }
  return found;
}

// Une seule configuration par réponse : deux motorisations ne se mélangent pas.
function specsTool(keep, extra) {
  return ({ configuration_id }) => {
    const c = configuration(configuration_id);
    const specs = getSpecs(c.id).filter(keep);
    return {
      configuration: c,
      ...(specs.length ? {} : { confidence: "indisponible" }),
      specs,
      ...extra?.(c),
    };
  };
}

async function decodeVin({ vin }) {
  const text = normalizeVin(vin);
  const pattern = PATTERN.test(text) ? text : vinPattern(text);
  const result = await identifyPattern(pattern, { cache });
  const fetchedAt = (await cache.get(pattern))?.fetchedAt ?? Date.now();
  const source = { title: "vPIC DecodeVinValues", publisher: "NHTSA", url: "https://vpic.nhtsa.dot.gov/api/", type: "gouvernement" };
  const consulted_on = new Date(fetchedAt).toISOString().slice(0, 10);
  const decoded = Object.fromEntries(
    Object.entries(result.decoded).map(([key, value]) => [
      key,
      value
        ? { value, confidence: "source tierce", source, verified_on: consulted_on }
        : { value: null, confidence: "indisponible", source: null, verified_on: null },
    ]),
  );
  return { ...result, decoded };
}

// Fiches de creations/<drawing>/parts/. Leurs textes n'ont ni source citée ni date de vérification.
function components({ configuration_id, system, component_id }) {
  const { drawing } = configuration(configuration_id);
  if (!drawing) return { configuration_id, drawing: null, confidence: "indisponible", components: [] };
  if (!/^[a-z0-9-]+$/.test(drawing)) throw new ToolError("Nom de dessin invalide.");
  const read = (name) => JSON.parse(readFileSync(new URL(`../creations/${drawing}/parts/${name}.json`, import.meta.url), "utf8"));
  const systems = read("_systems");
  if (system !== undefined && !Object.hasOwn(systems, system)) {
    throw new ToolError(`Système inconnu. Disponibles : ${Object.keys(systems).join(", ")}.`);
  }
  let list = (system ? [system] : Object.keys(systems)).flatMap((name) => Object.entries(read(name)));
  if (component_id !== undefined) {
    list = list.filter(([id]) => id === component_id);
    if (!list.length) throw new ToolError("Pièce inconnue : appelle l'outil sans component_id pour la liste.");
  }
  const detail = system !== undefined || component_id !== undefined;
  return {
    configuration_id,
    drawing,
    components: list.map(([id, part]) => ({
      id,
      fr: part.fr,
      en: part.en,
      sys: part.sys,
      source: { title: `creations/${drawing}/parts/${part.sys}.json`, publisher: "Comment c'est fait?", url: null, type: "tierce" },
      verified_on: null,
      confidence: "à confirmer",
      ...(detail && { role_fr: part.role_fr, specs: part.specs }),
      // Prix seulement pour une pièce précise ; périmés après 30 jours.
      ...(component_id !== undefined && {
        shops: part.shops && Object.fromEntries(
          Object.entries(part.shops).map(([shop, s]) => [shop, {
            ...s,
            confidence: s.price === null ? "indisponible" : "source tierce",
            stale: Date.now() - Date.parse(s.date) > 30 * 864e5,
          }]),
        ),
      }),
    })),
  };
}

const ID = { configuration_id: "Identifiant de configuration (candidates de decode_vin)." };
const TOOLS = {
  decode_vin: {
    description: "Identifie un véhicule à partir d'un NIV (17 caractères) ou d'un motif (ex. JF1GJAA6*DH). Seul le motif est envoyé à vPIC.",
    args: { vin: "NIV ou motif." },
    run: decodeVin,
  },
  get_vehicle_specs: {
    description: "Toutes les spécifications et les rappels d'une configuration, avec source, date et confiance.",
    args: ID,
    run: specsTool(() => true, (c) => ({ recalls: getRecalls(c.id) })),
  },
  get_engine_specs: {
    description: "Spécifications liées au moteur d'une configuration (hors entretien).",
    args: ID,
    run: specsTool((s) => Object.hasOwn(s.applies_to, "engine") && !s.key.startsWith("maintenance.")),
  },
  get_fluid_capacities: {
    description: "Capacités et types de fluides d'une configuration.",
    args: ID,
    run: specsTool((s) => /^(engine_oil|coolant|cvt_fluid|front_differential|rear_differential|brake_fluid|ac|fuel_tank)\.(capacity|type|refrigerant)/.test(s.key)),
  },
  get_maintenance_schedule: {
    description: "Intervalles d'entretien d'une configuration ; « indisponible » quand ils ne sont pas documentés.",
    args: ID,
    run: specsTool((s) => s.key.startsWith("maintenance.")),
  },
  get_vehicle_components: {
    description: "Pièces dessinées d'une configuration. Sans filtre : la liste ; avec system : les fiches ; avec component_id : la fiche et les prix.",
    args: ID,
    optional: { system: "Clé de système (ex. engine).", component_id: "Identifiant de pièce." },
    run: components,
  },
};

const listTools = () =>
  Object.entries(TOOLS).map(([name, t]) => ({
    name,
    description: t.description,
    inputSchema: {
      type: "object",
      properties: Object.fromEntries(Object.entries({ ...t.args, ...t.optional }).map(([k, d]) => [k, { type: "string", description: d }])),
      required: Object.keys(t.args),
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  }));

async function callTool(tool, args) {
  try {
    const allowed = { ...tool.args, ...tool.optional };
    if (Object.keys(args).some((k) => !Object.hasOwn(allowed, k))) throw new ToolError(`Argument non reconnu. Acceptés : ${Object.keys(allowed).join(", ")}.`);
    for (const k of Object.keys(allowed)) {
      if (args[k] === undefined && !Object.hasOwn(tool.args, k)) continue;
      if (typeof args[k] !== "string" || !args[k] || args[k].length > 100) throw new ToolError(`Argument « ${k} » : texte de 1 à 100 caractères attendu.`);
    }
    return { content: [{ type: "text", text: JSON.stringify(await tool.run(args)) }] };
  } catch (e) {
    return { content: [{ type: "text", text: e.message }], isError: true };
  }
}

const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

async function handle(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return send({ id: null, error: { code: -32700, message: "JSON invalide." } });
  }
  const { id, method, params = {} } = isObject(message) ? message : {};
  const validId = typeof id === "string" || typeof id === "number";
  if (isObject(message) && method === undefined && ("result" in message || "error" in message)) return;
  if (message?.jsonrpc !== "2.0" || typeof method !== "string" || (id !== undefined && !validId)) {
    return send({ id: validId ? id : null, error: { code: -32600, message: "Requête invalide." } });
  }
  if (id === undefined) return; // notification : jamais de réponse
  const fail = (code, text) => send({ id, error: { code, message: text } });
  try {
    if (!isObject(params)) return fail(-32602, "Paramètres invalides.");
    if (method === "initialize") {
      return send({ id, result: {
        protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "comment-cest-fait", version: "0.1.0" },
      } });
    }
    if (method === "ping") return send({ id, result: {} });
    if (method === "tools/list") return send({ id, result: { tools: listTools() } });
    if (method !== "tools/call") return fail(-32601, "Méthode inconnue.");
    const args = params.arguments ?? {};
    if (!Object.hasOwn(TOOLS, params.name) || !isObject(args)) return fail(-32602, "Outil inconnu ou arguments invalides.");
    send({ id, result: await callTool(TOOLS[params.name], args) });
  } catch {
    fail(-32603, "Erreur interne.");
  }
}

createInterface({ input: process.stdin, crlfDelay: Infinity }).on("line", (line) => {
  if (line.trim()) handle(line);
});
