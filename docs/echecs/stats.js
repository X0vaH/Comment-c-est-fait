// Section Joueurs : les statistiques publiques d'un joueur de chess.com, à partir de son pseudo.
// API publique, sans clé ni compte (https://www.chess.com/news/view/published-data-api) ; rien n'est demandé avant une recherche.
import { make } from "../_commun/app.js";

const API = "https://api.chess.com/pub/player/";
const KEY = "ccf-echecs-joueur"; // dernier pseudo trouvé
const NAME = /^[\w-]{2,30}$/;
const RECENT = 10;
const CADENCES = [["chess_bullet", "Bullet"], ["chess_blitz", "Blitz"], ["chess_rapid", "Rapide"], ["chess_daily", "Par correspondance"]];
const CLASSES = { bullet: "Bullet", blitz: "Blitz", rapid: "Rapide", daily: "Par correspondance" };
const DRAWS = ["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"];
const day = (seconds) => new Date(seconds * 1000).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric" });
const many = (n, word) => `${n.toLocaleString("fr-CA")} ${word}${n > 1 ? "s" : ""}`;

// Cadences jouées : { name, rating, best, win, draw, loss, total }. Une donnée absente vaut null.
export function readStats(stats) {
  return CADENCES.filter(([key]) => stats[key]).map(([key, name]) => {
    const { last, best, record = {} } = stats[key];
    const { win = 0, draw = 0, loss = 0 } = record;
    return { name, rating: last?.rating ?? null, best: best?.rating ?? null, bestDate: best?.date ?? null, win, draw, loss, total: win + draw + loss };
  });
}
// Dernières parties, la plus récente en premier, vues par le joueur : { result (win, draw, loss), color, rival, rivalRating, cadence, date, url }.
export function readGames(games, username) {
  const me = username.toLowerCase();
  return games.filter((g) => g.rules === "chess").slice(-RECENT).reverse().map((g) => {
    const color = g.white.username.toLowerCase() === me ? "w" : "b";
    const [mine, rival] = color === "w" ? [g.white, g.black] : [g.black, g.white];
    const result = mine.result === "win" ? "win" : DRAWS.includes(mine.result) ? "draw" : "loss";
    return { result, color, rival: rival.username, rivalRating: rival.rating, cadence: CLASSES[g.time_class] ?? g.time_class, date: g.end_time, url: g.url };
  });
}

async function get(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw Object.assign(new Error(`chess.com : ${answer.status}`), { status: answer.status });
  return answer.json();
}
async function lastGames(username) {
  const { archives } = await get(`${API}${username}/games/archives`);
  const month = archives.at(-1);
  return month?.startsWith(API) ? readGames((await get(month)).games, username) : [];
}
const link = (text, url) => (/^https:\/\/www\.chess\.com\//.test(url ?? "") ? Object.assign(make("a", "", text), { href: url, target: "_blank", rel: "noopener noreferrer" }) : make("span", "", text));

export function createStats(root) {
  let ticket = 0; // la réponse d'une recherche remplacée est ignorée
  const form = make("form", "st-form");
  const field = make("label", "ch-field", "Pseudo chess.com");
  const input = Object.assign(make("input"), { id: "st-name", type: "text", autocomplete: "off", spellcheck: false, maxLength: 30, required: true });
  input.setAttribute("autocapitalize", "none");
  try { input.value = localStorage.getItem(KEY) ?? ""; } catch {}
  field.append(input);
  form.append(field, Object.assign(make("button", "ch-btn main", "Voir les stats"), { type: "submit" }));
  const status = make("p", "ch-status", "Tape le pseudo d'un joueur pour voir ses cotes, ses résultats et ses dernières parties.");
  status.setAttribute("role", "status");
  const out = make("div", "st-out");
  root.replaceChildren(form, status, out, make("p", "ch-note", "Données publiques de chess.com. Le pseudo est envoyé à chess.com seulement quand tu cherches."));

  function cadence({ name, rating, best, bestDate, win, draw, loss, total }) {
    const box = make("section", "st-card");
    box.append(make("h3", "", name), make("p", "st-rating", rating === null ? "Indisponible" : String(rating)));
    if (best !== null) box.append(make("p", "", `Record : ${best}${bestDate ? `, le ${day(bestDate)}` : ""}`));
    if (total) {
      const bar = make("div", "st-bar");
      bar.setAttribute("aria-hidden", "true");
      for (const [cls, n] of [["win", win], ["draw", draw], ["loss", loss]]) {
        const part = make("span", cls);
        part.style.flexGrow = n;
        bar.append(part);
      }
      box.append(bar, make("p", "", `${many(total, "partie")}, ${Math.round((100 * win) / total)} % gagnées`), make("p", "st-small", [many(win, "gagnée"), many(draw, "nulle"), many(loss, "perdue")].join(", ")));
    }
    return box;
  }
  function player(profile, stats) {
    const head = make("h2", "", [profile.title, profile.name || profile.username].filter(Boolean).join(" "));
    const about = make("p", "st-about");
    about.append(link(profile.username, profile.url), ` · membre depuis le ${day(profile.joined)} · vu le ${day(profile.last_online)}`);
    const cards = make("div", "st-cards");
    const played = readStats(stats);
    cards.append(...played.map(cadence));
    const others = [stats.tactics?.highest && `Problèmes : meilleure cote ${stats.tactics.highest.rating}`, stats.puzzle_rush?.best && `Puzzle Rush : record ${stats.puzzle_rush.best.score}`, stats.fide && `Cote FIDE déclarée : ${stats.fide}`].filter(Boolean);
    return [head, about, ...(played.length ? [cards] : [make("p", "", "Aucune partie classée.")]), ...(others.length ? [make("p", "", others.join(" · "))] : [])];
  }
  const RESULT = { win: "Gagnée", draw: "Nulle", loss: "Perdue" };
  function recent(games) {
    const list = make("ul", "st-games");
    for (const g of games) {
      const row = make("li");
      const text = make("span");
      text.append(link(`contre ${g.rival} (${g.rivalRating})`, g.url), make("span", "st-small", `${g.cadence}, ${g.color === "w" ? "blancs" : "noirs"}, ${day(g.date)}`));
      row.append(make("span", `st-result ${g.result}`, RESULT[g.result]), text);
      list.append(row);
    }
    return [make("h3", "", "Dernières parties"), list];
  }

  async function search(name) {
    const mine = ++ticket;
    out.replaceChildren();
    if (!NAME.test(name)) {
      status.textContent = "Un pseudo chess.com n'a que des lettres, des chiffres, des tirets et des soulignés.";
      return;
    }
    status.textContent = "Recherche…";
    const username = name.toLowerCase();
    try {
      const [profile, stats] = await Promise.all([get(API + username), get(`${API}${username}/stats`)]);
      if (mine !== ticket) return;
      status.textContent = "";
      out.replaceChildren(...player(profile, stats));
      try { localStorage.setItem(KEY, name); } catch {}
    } catch (e) {
      if (mine !== ticket) return;
      status.textContent = e.status === 404 || e.status === 410 ? `Aucun joueur « ${name} » sur chess.com. Vérifie le pseudo.`
        : e.status === 429 ? "Trop de recherches d'un coup. Réessaie dans une minute." : "chess.com ne répond pas. Vérifie ta connexion, puis réessaie.";
      return;
    }
    // Les parties arrivent après : si elles manquent, les stats restent affichées.
    try {
      const games = await lastGames(username);
      if (mine === ticket && games.length) out.append(...recent(games));
    } catch {
      if (mine === ticket) out.append(make("p", "ch-note", "Dernières parties indisponibles."));
    }
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    search(input.value.trim());
  });
  return { search };
}
