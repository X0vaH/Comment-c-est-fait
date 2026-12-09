// ---------- Identification par NIV (sous l'anatomie d'un véhicule) ----------
// Ajouté après services/vin.mjs et services/match.mjs. Le NIV n'est ni conservé, ni affiché, ni envoyé : seul le motif
// (sans numéro de série) part vers NHTSA vPIC. Rappels et consommation sont demandés par marque, modèle et année.
const NIV = __NIV__; // { configurations (avec details, src/niv-data.mjs), pages: { slug: fichier } }
const form = document.querySelector(".niv-form");
const input = document.querySelector(".niv-input");
const reveal = document.querySelector(".niv-reveal input");
const statusLine = document.querySelector(".niv-status");
const out = document.querySelector(".niv-result");
const VPIC = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
const RECALLS = "https://api.nhtsa.gov/recalls/recallsByVehicle";
const EPA = "https://www.fueleconomy.gov/ws/rest/vehicle";
let run = 0;

function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
const getJson = async (url) => {
  const r = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000), referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};
const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

// Un tableau par source : titre, source, lignes [libellé, valeur, langue].
function tableOf(title, source, rows) {
  const table = el("table", null, { class: "niv-table" });
  const caption = el("caption");
  caption.append(el("span", title, { class: "niv-title" }), el("span", source, { class: "niv-source" }));
  const body = el("tbody");
  for (const [label, value, lang] of rows) {
    const tr = el("tr");
    const td = el("td", value || "indisponible", value ? (lang ? { lang } : {}) : { class: "niv-missing" });
    tr.append(el("th", label, { scope: "row" }), td);
    body.append(tr);
  }
  table.append(caption, body);
  return table;
}

const TRANSMISSIONS = { CVT: "CVT", manual: "manuelle", automatic: "automatique" };
const BODIES = { sedan: "berline", hatchback: "à hayon", wagon: "familiale" };
function identity(raw) {
  const f = decodedFields(raw);
  return tableOf("Véhicule", "Source : NHTSA vPIC", [
    ["Année", raw.ModelYear],
    ["Marque", raw.Make],
    ["Modèle", raw.Model],
    ["Version", raw.Trim],
    ["Carrosserie", BODIES[f.body] ?? f.body],
    ["Cylindrée", f.displacement_l ? `${f.displacement_l.toLocaleString("fr-CA", { minimumFractionDigits: 1 })} L` : ""],
    ["Cylindres", raw.EngineCylinders],
    ["Code moteur", raw.EngineModel],
    ["Carburant", raw.FuelTypePrimary === "Gasoline" ? "essence" : raw.FuelTypePrimary],
    ["Transmission", TRANSMISSIONS[f.transmission]],
    ["Rouage", f.drive],
    ["Pays d'assemblage", raw.PlantCountry],
  ]);
}

function anatomy(raw) {
  const matches = matchConfigurations(raw, NIV.configurations).filter((c) => NIV.pages[c.drawing]);
  const p = el("p", null, { class: "niv-anatomy" });
  if (!matches.length) {
    p.append("Pas encore construit. Pour l'ajouter à la file : ", el("code", "npm run add"));
    return p;
  }
  for (const slug of new Set(matches.map((c) => c.drawing))) p.append(el("a", "Voir l'anatomie", { href: NIV.pages[slug], class: "niv-go" }));
  if (matches.length > 1) p.append(" Plusieurs configurations possibles : à confirmer.");
  return p;
}

// Huiles et liquides : seulement pour une configuration enregistrée, jamais empruntés à une autre variante.
function fluids(config) {
  if (config) return tableOf("Huiles et liquides", `Pour ${config.details.variant}. ${config.details.fluidsSource}`, config.details.fluids);
  return tableOf("Huiles et liquides", "Pas encore enregistrés pour ce véhicule : cherche-les dans ProDemand ou le manuel du propriétaire (bouton au bas de la page)", [["Huile moteur", ""], ["Huile de transmission", ""]]);
}

// Rappels : ceux de Transport Canada, en français, s'ils sont enregistrés ; sinon NHTSA, en anglais.
async function recalls(raw, config) {
  if (config?.details.recalls.length) return tableOf("Rappels du modèle", config.details.recallsSource, config.details.recalls);
  const q = new URLSearchParams({ make: raw.Make, model: raw.Model, modelYear: raw.ModelYear });
  const found = list((await getJson(`${RECALLS}?${q}`)).results);
  const rows = found.map((r) => [r.NHTSACampaignNumber, [r.Component, r.Summary].filter(Boolean).join(" — "), "en"]);
  return tableOf("Rappels du modèle", "Source : NHTSA (États-Unis), en anglais seulement. Pour l'année et le modèle, pas pour ta voiture", rows.length ? rows : [["Rappels", "aucun rappel retourné"]]);
}

// EPA : on garde les versions de même cylindrée, transmission et carrosserie ; s'il en reste plusieurs, on les montre toutes.
async function consumption(raw) {
  const f = decodedFields(raw);
  const menu = async (path, params) => list((await getJson(`${EPA}/menu/${path}?${new URLSearchParams(params)}`))?.menuItem);
  const year = raw.ModelYear;
  const make = (await menu("make", { year })).find((m) => m.value.toLowerCase() === raw.Make.toLowerCase())?.value;
  const name = raw.Model.toLowerCase();
  const wagon = f.body === "hatchback" || f.body === "wagon";
  const models = (make ? await menu("model", { year, make }) : []).filter((m) => {
    const v = m.value.toLowerCase();
    if (v !== name && !v.startsWith(name + " ")) return false;
    if (f.body && /wagon|hatch|5-door/.test(v) !== wagon) return false;
    return !f.drive || !/\b(awd|fwd|rwd|4wd|2wd)\b/.test(v) || v.includes(f.drive.toLowerCase());
  });
  const options = [];
  for (const m of models.slice(0, 4)) {
    for (const o of await menu("options", { year, make, model: m.value })) {
      if (f.displacement_l && !o.text.includes(`${f.displacement_l.toFixed(1)} L`)) continue;
      if (f.transmission === "CVT" && !/variable/i.test(o.text)) continue;
      if (f.transmission === "manual" && !/^Man/.test(o.text)) continue;
      if (f.transmission === "automatic" && !/^Auto/.test(o.text)) continue;
      options.push({ ...o, model: m.value });
    }
  }
  const rows = [];
  for (const o of options.slice(0, 4)) {
    const v = await getJson(`${EPA}/${encodeURIComponent(o.value)}`);
    const l100 = (mpg) => (Number(mpg) > 0 ? `${(235.215 / Number(mpg)).toLocaleString("fr-CA", { maximumFractionDigits: 1 })} L/100 km` : "");
    if (options.length > 1) rows.push(["Version", `${o.model} · ${o.text}`, "en"]);
    rows.push(["Ville", l100(v.city08)], ["Route", l100(v.highway08)], ["Combinée", l100(v.comb08)]);
  }
  const note = options.length > 1 ? "Plusieurs versions possibles. " : "";
  return tableOf("Consommation", `${note}Source : EPA fueleconomy.gov, convertie des mi/gal US`, rows.length ? rows : [["Consommation", ""]]);
}

// Le navigateur fait le PDF (« Enregistrer au format PDF ») ; le titre de la page devient le nom du fichier.
function pdfButton(vehicle) {
  const button = el("button", "Exporter en PDF", { type: "button", class: "niv-pdf" });
  button.addEventListener("click", () => {
    const title = document.title;
    document.title = `Comment c'est fait - ${vehicle}`;
    out.dataset.date = new Date().toLocaleDateString("fr-CA");
    print();
    document.title = title;
  });
  return button;
}

reveal.addEventListener("change", () => input.toggleAttribute("data-shown", reveal.checked));
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const mine = ++run;
  out.replaceChildren();
  const { valid, error } = validateVin(input.value);
  if (!valid) {
    statusLine.textContent = error;
    input.focus();
    return;
  }
  const pattern = vinPattern(input.value);
  input.value = ""; // le NIV ne reste ni dans la page ni en mémoire
  reveal.checked = false;
  input.removeAttribute("data-shown");
  statusLine.textContent = "Recherche…";
  let raw;
  try {
    raw = (await getJson(`${VPIC}${pattern}?format=json`)).Results?.[0];
  } catch {
    if (mine === run) statusLine.textContent = "NHTSA ne répond pas. Vérifie la connexion et réessaie.";
    return;
  }
  if (mine !== run) return;
  if (!raw?.Make || !raw.Model || !raw.ModelYear) {
    statusLine.textContent = "Véhicule non reconnu par NHTSA.";
    return;
  }
  statusLine.textContent = `${raw.ModelYear} ${raw.Make} ${raw.Model}`;
  const matches = matchConfigurations(raw, NIV.configurations);
  const config = matches.length === 1 ? matches[0] : null; // plusieurs variantes possibles : on n'en choisit pas une
  out.append(identity(raw), anatomy(raw), fluids(config));
  const slots = [
    [recalls, "Rappels indisponibles pour le moment."],
    [consumption, "Consommation indisponible pour le moment."],
  ].map(([load, failed]) => {
    const slot = el("div");
    out.append(slot);
    return load(raw, config).then((node) => slot.append(node), () => slot.append(el("p", failed)));
  });
  await Promise.all(slots);
  if (mine === run) out.append(pdfButton(statusLine.textContent));
});
// Retour arrière du navigateur : rien ne doit réapparaître dans le champ.
addEventListener("pagehide", () => { input.value = ""; });
