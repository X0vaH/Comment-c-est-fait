// Vérifie les fiches de pièces : src/parts/<système>.json contre les ids dessinés dans docs/index.html.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const dir = new URL("src/parts/", root);
const HOSTS = { napa: "napacanada.com", pasuper: "pasuper.com", canadiantire: "canadiantire.ca" };
const bad = new Map(); // fichier -> [messages]
const flag = (file, msg) => (bad.get(file) ?? bad.set(file, []).get(file)).push(msg);

const sheets = new Map(); // id -> fichier
for (const f of readdirSync(dir).filter((n) => n.endsWith(".json") && !n.startsWith("_")).sort()) {
  const data = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  for (const [id, p] of Object.entries(data)) {
    if (sheets.has(id)) flag(f, `${id}: id en double (aussi dans ${sheets.get(id)})`);
    sheets.set(id, f);
    if (typeof p.role_fr !== "string" || p.role_fr.length < 60) flag(f, `${id}: role_fr trop court (${(p.role_fr ?? "").length}/60)`);
    if (typeof p.role_en !== "string" || !p.role_en.trim()) flag(f, `${id}: role_en vide`);
    if (!Array.isArray(p.specs) || !p.specs.length) flag(f, `${id}: specs vide`);
    if (p.shops === null) continue; // pièce non vendue en magasin (spec)
    if (typeof p.shops !== "object" || p.shops === undefined) { flag(f, `${id}: shops invalide`); continue; }
    for (const [shop, host] of Object.entries(HOSTS)) {
      const s = p.shops[shop];
      if (!s) { flag(f, `${id}: magasin ${shop} manquant`); continue; }
      if (s.price !== null && !(typeof s.price === "number" && s.price > 0)) flag(f, `${id}/${shop}: price doit être null ou > 0`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date ?? "")) flag(f, `${id}/${shop}: date absente ou mal formée`);
      let ok = false;
      try { const h = new URL(s.url).hostname; ok = new URL(s.url).protocol === "https:" && (h === host || h.endsWith("." + host)); } catch {}
      if (!ok) flag(f, `${id}/${shop}: URL invalide (attendu https sur ${host})`);
      if (s.currency !== "CAD") flag(f, `${id}/${shop}: currency doit être CAD`);
      if (typeof s.product !== "string" || !s.product.trim()) flag(f, `${id}/${shop}: product vide`);
    }
  }
}

// Capacités (model.mjs, Mitchell 1) : chaque valeur portée par une fiche y figure mot pour mot.
const { CAPACITIES } = await import(new URL("model.mjs", root));
const specText = readdirSync(dir).filter((n) => n.endsWith(".json") && !n.startsWith("_")).flatMap((f) => Object.values(JSON.parse(readFileSync(new URL(f, dir), "utf8"))).flatMap((p) => p.specs ?? [])).join("\n");
for (const [key, value] of Object.entries(CAPACITIES)) if (key !== "manualTransmission" && !specText.includes(value)) flag("(capacités)", `${key}: « ${value} » absent des fiches`);

const html = readFileSync(new URL("docs/index.html", root), "utf8");
const drawn = new Set([...html.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]));
for (const id of drawn) if (!sheets.has(id)) flag("(dessin)", `${id}: dessiné mais sans fiche`);
for (const [id, f] of sheets) if (!drawn.has(id)) flag(f, `${id}: fiche jamais dessinée`);

let n = 0;
for (const [f, msgs] of bad) {
  console.log(`${f} (${msgs.length})`);
  for (const m of msgs) console.log("  - " + m);
  n += msgs.length;
}
console.log(n ? `\n${n} problème(s) sur ${sheets.size} fiches, ${drawn.size} pièces dessinées` : `OK : ${sheets.size} fiches, ${drawn.size} pièces dessinées`);
process.exit(n ? 1 : 0);
