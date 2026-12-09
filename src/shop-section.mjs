// Créations qui ne sont pas des véhicules et qui ont leurs magasins (model.STORES) : tableau des pièces à acheter,
// total par magasin seulement si chaque pièce a un prix, et barre des parcours (model.FLOWS) sous la figure.
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const money = (v) => new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(v);
const priced = (s) => Number.isFinite(s?.price) && /^\d{4}-\d{2}-\d{2}$/.test(s.date ?? "");
const safe = (url, host) => {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === host || u.hostname.endsWith("." + host)) ? u.href : null;
  } catch {
    return null;
  }
};

// Total d'un magasin, ou nombre de prix manquants.
function totalOf(sheets, ids, key) {
  const missing = ids.filter((id) => !priced(sheets[id].shops?.[key])).length;
  return missing ? { missing } : { total: ids.reduce((sum, id) => sum + Math.round(sheets[id].shops[key].price * 100), 0) / 100, missing: 0 };
}

export function shopSection({ stores, buy, sheets }) {
  if (!stores) return "";
  const cell = (id, [key, name, host]) => {
    const s = sheets[id].shops?.[key];
    const ok = priced(s);
    const href = s && safe(s.url, host);
    const link = href ? `<a href="${esc(href)}" target="_blank" rel="noopener" aria-label="${ok ? "Voir" : "Chercher"} ${esc(sheets[id].fr)} chez ${esc(name)}">${ok ? "Voir" : "Chercher"}</a>` : "";
    return `<td data-store="${esc(name)}"><span class="px-price">${ok ? money(s.price) : "indisponible"}</span>${ok ? `<span class="px-small">relevé le ${s.date}</span>` : ""}${s?.note ? `<span class="px-note">${esc(s.note)}</span>` : ""}${link}</td>`;
  };
  const rows = buy.map((id) => `<tr><th scope="row"><button type="button" data-open-part="${id}">${esc(sheets[id].fr)}</button></th>${stores.map((s) => cell(id, s)).join("")}</tr>`).join("");
  const totals = stores.map(([key, name]) => {
    const t = totalOf(sheets, buy, key);
    return `<td data-store="${esc(name)}">${t.missing ? `<span class="px-price">pas de total</span><span class="px-small">${t.missing} prix manquants sur ${buy.length}</span>` : `<span class="px-price">${money(t.total)}</span>`}</td>`;
  }).join("");
  return `<section class="px" aria-labelledby="px-title"><h2 id="px-title">Prix des ${buy.length} pièces à acheter</h2><p>Dollars canadiens, avant taxes. Sans écran, clavier, souris ni Windows. Un total peut comprendre des articles épuisés ou vendus par un tiers : voir les notes.</p><table><thead><tr><th scope="col">Pièce</th>${stores.map((s) => `<th scope="col">${esc(s[1])}</th>`).join("")}</tr></thead><tbody>${rows}</tbody><tfoot><tr><th scope="row">Total</th>${totals}</tr></tfoot></table></section>`;
}

export function flowBar(flows) {
  if (!flows) return "";
  const tabs = flows.map((f, i) => `<button type="button" data-flow="${i}" aria-pressed="false" aria-controls="fl-${i}">${esc(f.name)}</button>`).join("");
  const panels = flows.map((f, i) => `<div class="fl-panel" id="fl-${i}" hidden><ol>${f.steps.map(([text, ids]) => `<li><button type="button" data-lit="${ids.join(" ")}" aria-pressed="false">${esc(text)}</button></li>`).join("")}</ol><p>${esc(f.note)}</p></div>`).join("");
  return `<div class="fl"><div class="fl-tabs" role="group" aria-label="Comment ça marche"><span>Comment ça marche</span>${tabs}</div>${panels}</div>`;
}
