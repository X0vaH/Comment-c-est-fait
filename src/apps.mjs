// Applis du bureau : chaque dossier de src/apps/ qui a un app.mjs, dans l'ordre de sa fiche. Mode d'emploi : src/apps/README.md.
import { existsSync, readdirSync } from "node:fs";

const DIR = new URL("./apps/", import.meta.url);
const ids = readdirSync(DIR).filter((id) => existsSync(new URL(`${id}/app.mjs`, DIR)));
export const APPS = (
  await Promise.all(ids.map(async (id) => ({ id, desk: existsSync(new URL(`${id}/desk.js`, DIR)), ...(await import(new URL(`${id}/app.mjs`, DIR).href)).default })))
).sort((a, b) => a.order - b.order);
