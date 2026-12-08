import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = join(dirname(fileURLToPath(import.meta.url)), "..", "kit");

// Le moteur du kit, inséré tel quel dans la page (sans ses « export »).
export const kitScript = () => readFileSync(join(KIT, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
