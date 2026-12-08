// Lecture des données de data/.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DATA = new URL("../data/", import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, DATA), "utf8"));
const readIfAny = (file) => {
  try {
    return read(file);
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
};
const known = (id) => {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Identifiant de configuration invalide.");
  return id;
};

export function loadConfigurations(dataDir = fileURLToPath(DATA)) {
  const dir = join(dataDir, "configurations");
  return readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}
export const loadSources = () => read("sources.json");

// Chaque entrée reçoit sa source résolue (ou null).
function withSources(list) {
  const sources = loadSources();
  return list.map((item) => ({ ...item, source: sources[item.source_id] ?? null }));
}
export const getSpecs = (id) => withSources(readIfAny(`specs/${known(id)}.json`));
export const getSpec = (id, key) => getSpecs(id).find((s) => s.key === key) ?? null;
export const getRecalls = (id) => withSources(readIfAny(`recalls/${known(id)}.json`));
