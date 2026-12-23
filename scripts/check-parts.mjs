// Vérifie les fiches de pièces : creations/<slug>/parts/<système>.json contre les ids dessinés dans docs/<slug>/index.html.
// node scripts/check-parts.mjs [slug]  (sans slug : chaque véhicule « publié » de creations/creations.json)
import { existsSync, readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const CREATIONS = JSON.parse(readFileSync(new URL("creations/creations.json", root), "utf8"));
const wanted = process.argv[2];
if (wanted && !CREATIONS.some((v) => v.slug === wanted)) {
  console.log(`véhicule inconnu : ${wanted}`);
  process.exit(1);
}
let total = 0;
for (const v of CREATIONS.filter((v) => (wanted ? v.slug === wanted : v.statut === "publié"))) total += await checkCreation(v.slug, (v.type ?? "vehicule") === "vehicule");
process.exit(total ? 1 : 0);

async function checkCreation(slug, isCar) {
  const vdir = new URL(`creations/${slug}/`, root);
  const dir = new URL("parts/", vdir);
  const bad = new Map(); // fichier -> [messages]
  const flag = (file, msg) => (bad.get(file) ?? bad.set(file, []).get(file)).push(msg);

  // Systèmes (_systems.json) : un fichier <clé>.json par système, rôle de 60 caractères ou plus, nom FR et EN.
  const SYSTEMS = JSON.parse(readFileSync(new URL("_systems.json", dir), "utf8"));
  const files = readdirSync(dir).filter((n) => n.endsWith(".json") && !n.startsWith("_")).sort();
  for (const [key, s] of Object.entries(SYSTEMS)) {
    if (!files.includes(`${key}.json`)) flag("_systems.json", `${key}: fichier ${key}.json absent`);
    if (!s.fr || !s.en) flag("_systems.json", `${key}: nom fr ou en vide`);
    if (typeof s.role_fr !== "string" || s.role_fr.length < 60) flag("_systems.json", `${key}: role_fr trop court (${(s.role_fr ?? "").length}/60)`);
    if (typeof s.role_en !== "string" || !s.role_en.trim()) flag("_systems.json", `${key}: role_en vide`);
  }

  const { CAPACITIES = {}, UNSOLD = [], STORES, BUY = [], FLOWS = [], PAINT = {} } = await import(new URL("model.mjs", vdir)); // UNSOLD : pièces non vendues en magasin
  // Magasins : ceux de la création (STORES, model.mjs), sinon ceux des véhicules.
  const HOSTS = STORES ? Object.fromEntries(STORES.map(([key, , host]) => [key, host])) : { napa: "napacanada.com", pasuper: "pasuper.com", canadiantire: "canadiantire.ca" };
  const sheets = new Map(); // id -> fichier
  for (const f of files) {
    const data = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    if (!SYSTEMS[f.slice(0, -5)]) flag(f, "système absent de _systems.json");
    for (const [id, p] of Object.entries(data)) {
      if (sheets.has(id)) flag(f, `${id}: id en double (aussi dans ${sheets.get(id)})`);
      sheets.set(id, f);
      if (`${p.sys}.json` !== f) flag(f, `${id}: sys « ${p.sys} » ne correspond pas au fichier`);
      if (typeof p.role_fr !== "string" || p.role_fr.length < 60) flag(f, `${id}: role_fr trop court (${(p.role_fr ?? "").length}/60)`);
      if (typeof p.role_en !== "string" || !p.role_en.trim()) flag(f, `${id}: role_en vide`);
      if (!Array.isArray(p.specs) || !p.specs.length) flag(f, `${id}: specs vide`);
      if (STORES && BUY.includes(id) && !p.shops) flag(f, `${id}: pièce à acheter sans magasins`);
      if (STORES && !BUY.includes(id) && (p.shops || !p.included)) flag(f, `${id}: attendu shops null et « included » (ou ajouter à BUY)`);
      if (p.shops === null) {
        if (isCar && !UNSOLD.includes(id)) flag(f, `${id}: aucun magasin (absent de UNSOLD)`);
        continue;
      }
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

  for (const id of BUY) if (!sheets.has(id)) flag("(achats)", `${id}: dans BUY sans fiche`);
  for (const flow of FLOWS) for (const [, ids] of flow.steps) for (const id of ids) if (!sheets.has(id)) flag("(parcours)", `${flow.name}: ${id} sans fiche`);

  for (const id of Object.keys(PAINT)) if (!sheets.has(id)) flag("(couleurs)", `${id}: dans PAINT sans fiche`);

  // Capacités (model.mjs, Mitchell 1) : chaque valeur portée par une fiche y figure mot pour mot.
  const specText = files.flatMap((f) => Object.values(JSON.parse(readFileSync(new URL(f, dir), "utf8"))).flatMap((p) => p.specs ?? [])).join("\n");
  for (const [key, value] of Object.entries(CAPACITIES)) if (key !== "manualTransmission" && !specText.includes(value)) flag("(capacités)", `${key}: « ${value} » absent des fiches`);

  const built = new URL(`docs/${slug}/index.html`, root);
  if (!existsSync(built)) flag("(dessin)", `docs/${slug}/index.html absent : node build.mjs --light --creation ${slug}`);
  const html = existsSync(built) ? readFileSync(built, "utf8") : "";
  const drawn = new Set([...html.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]));
  for (const id of drawn) if (!sheets.has(id)) flag("(dessin)", `${id}: dessiné mais sans fiche`);
  for (const [id, f] of sheets) if (!drawn.has(id)) flag(f, `${id}: fiche jamais dessinée`);

  let n = 0;
  for (const [f, msgs] of bad) {
    console.log(`${f} (${msgs.length})`);
    for (const m of msgs) console.log("  - " + m);
    n += msgs.length;
  }
  console.log(n ? `\n${slug} : ${n} problème(s) sur ${sheets.size} fiches, ${drawn.size} pièces dessinées` : `OK ${slug} : ${sheets.size} fiches, ${drawn.size} pièces dessinées`);
  return n;
}
