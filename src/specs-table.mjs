// Tableaux des spécifications et des rappels (data/), sous la figure, dans #specifications (ancre de la barre).
// Sans configuration dessinée : « indisponible ».
import { loadConfigurations, getSpecs, getRecalls } from "../services/specs.mjs";

const GROUPS = {
  engine_oil: "Huile moteur",
  coolant: "Liquide de refroidissement",
  cvt_fluid: "Huile de transmission CVT",
  front_differential: "Différentiel avant",
  rear_differential: "Différentiel arrière",
  brake_fluid: "Liquide de frein",
  ac: "Climatisation",
  fuel_tank: "Réservoir d'essence",
  fuel: "Carburant",
  fuel_economy: "Consommation (EPA)",
  tire: "Pneus",
  maintenance: "Intervalles d'entretien",
};
const LABELS = {
  capacity: "Capacité",
  capacity_with_filter: "Capacité avec filtre",
  capacity_without_filter: "Capacité sans filtre",
  capacity_total: "Capacité totale",
  type: "Type",
  filter_part_number: "Référence du filtre",
  refrigerant_charge: "Charge de réfrigérant",
  refrigerant_type: "Réfrigérant",
  size: "Dimension",
  city: "Ville",
  highway: "Route",
  combined: "Combinée",
  interval_distance: "distance",
  interval_time: "durée",
};

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function labelOf(key) {
  const [group, a, b] = key.split(".");
  return group === "maintenance" ? `${GROUPS[a] ?? a} : ${LABELS[b] ?? b}` : (LABELS[a] ?? a);
}
const valueOf = (s) =>
  s.value === null ? "Indisponible" : `${typeof s.value === "number" ? s.value.toLocaleString("fr-CA") : s.value}${s.unit ? " " + s.unit : ""}`;
const sourceOf = (s) => {
  if (!s.source) return "—";
  const name = esc(s.source.publisher);
  return s.source.url?.startsWith("https://") ? `<a href="${esc(s.source.url)}" target="_blank" rel="noopener">${name}</a>` : name;
};
const table = (title, head, body) =>
  `<section class="sb-data"><h3>${title}</h3><div class="sb-data-scroll" tabindex="0" role="region" aria-label="${title}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>${body}</table></div></section>`;

export function specsTables(slug) {
  const tables = loadConfigurations()
    .filter((c) => c.drawing === slug)
    .map((c) => {
      const groups = Map.groupBy(getSpecs(c.id), (s) => s.key.split(".")[0]);
      const rows = [...groups]
        .map(
          ([group, list]) =>
            `<tbody><tr><th class="sb-data-group" scope="rowgroup" colspan="5">${esc(GROUPS[group] ?? group)}</th></tr>${list
              .map((s) => `<tr${s.value === null ? " data-missing" : ""}><th scope="row">${esc(labelOf(s.key))}</th><td>${esc(valueOf(s))}</td><td>${sourceOf(s)}</td><td>${esc(s.verified_on ?? "—")}</td><td>${esc(s.confidence)}</td></tr>`)
              .join("")}</tbody>`,
        )
        .join("");
      const name = `${c.make} ${c.model} ${c.year} · ${c.engine} · ${c.transmission} · ${c.drive}`;
      const recalls = getRecalls(c.id)
        .map((r) => `<tr><th scope="row">${esc(r.number)}</th><td>${esc(r.date)}</td><td>${esc(r.fr)}</td><td>${sourceOf(r)}</td></tr>`)
        .join("");
      return (
        table(`Spécifications · ${esc(name)}`, ["Spécification", "Valeur", "Source", "Vérifié le", "Confiance"], rows) +
        (recalls ? table("Rappels", ["Numéro", "Date", "Description", "Source"], `<tbody>${recalls}</tbody>`) : "")
      );
    })
    .join("");
  return `<div id="specifications">${tables || "<p>Spécifications : indisponible.</p>"}</div>`;
}
