// Leçon d'ouverture : suit le répertoire (repertoire.js) sur un échiquier. Aucun accès à la page ni au moteur.
import { Chess } from "./chess.js";

const words = (text) => (text ?? "").split(" ").filter(Boolean);
// Même position : pièces, trait et droits de roque. Deux ordres de coups différents se rejoignent.
const keyOf = (chess) => chess.fen().split(" ").slice(0, 3).join(" ");

// Répertoire d'une ouverture, par position : { moves: Map(coup → { san, from, to, why, sf, fill }), lines: Map(ligne → coup) }.
export function buildBook(opening) {
  const nodes = new Map();
  const ends = new Map();
  const avoid = new Map();
  const nodeAt = (key) => nodes.get(key) ?? nodes.set(key, { moves: new Map(), lines: new Map() }).get(key);
  for (const line of opening.lines) {
    const chess = new Chess();
    for (const [san, why = "", source = {}] of [...words(line.start).map((m) => [m]), ...line.moves]) {
      const node = nodeAt(keyOf(chess));
      const { from, to } = chess.move(san);
      const known = node.moves.get(san);
      if (!known) node.moves.set(san, { san, from, to, why, ...source });
      else if (!known.why) Object.assign(known, { why, ...source });
      node.lines.set(line.id, san);
    }
    ends.set(keyOf(chess), line);
  }
  for (const { start, san, why } of opening.avoid) {
    const chess = new Chess();
    for (const m of words(start)) chess.move(m);
    avoid.set(`${keyOf(chess)} ${san}`, why);
  }
  return { nodes, ends, avoid };
}

// lineId : ligne à suivre, ou null pour en tirer une au hasard. both : partie libre, le joueur bouge les deux couleurs.
export function createLesson({ opening, lineId = null, both = false, rng = Math.random }) {
  const book = buildBook(opening);
  const chess = new Chess();
  const any = (list) => list[Math.floor(rng() * list.length)];
  let line = opening.lines.find((l) => l.id === lineId) ?? any(opening.lines);
  const node = () => book.nodes.get(keyOf(chess));

  const lesson = {
    get color() { return both ? chess.turn() : opening.color; },
    // La ligne suivie ; elle change si on joue un autre bon coup du répertoire.
    line: () => line,
    fen: () => chess.fen(),
    turn: () => chess.turn(),
    mine: () => both || chess.turn() === opening.color,
    history: () => chess.history(),
    lastMove: () => chess.history({ verbose: true }).at(-1) ?? null,
    inCheck: () => chess.inCheck(),
    pieceAt: (square) => chess.get(square) ?? null,
    legalFrom: (square) => [...new Set(chess.moves({ square, verbose: true }).map((m) => m.to))],
    // Coups du répertoire dans cette position, celui de la ligne suivie en premier. Vide : la vidéo ne dit rien.
    advice() {
      const here = node();
      if (!here) return [];
      const first = here.lines.get(line.id);
      return [...here.moves.values()].sort((a, b) => (b.san === first) - (a.san === first));
    },
    // Partie libre : adopte une ligne qui passe par cette position, s'il y en a une.
    follow() {
      const here = node();
      const end = book.ends.get(keyOf(chess));
      if (here && !here.lines.has(line.id)) line = opening.lines.find((l) => here.lines.has(l.id));
      else if (!here && end) line = end;
    },
    // Raison d'éviter un coup, selon la vidéo ; null si elle n'en parle pas.
    warning: (san) => book.avoid.get(`${keyOf(chess)} ${san}`) ?? null,
    // Ligne qui se termine ici, ou null.
    ending: () => (node() ? null : book.ends.get(keyOf(chess)) ?? null),
    // Coup adverse du répertoire ; null si la vidéo ne dit rien.
    reply() {
      const here = node();
      if (!here) return null;
      if (!here.lines.has(line.id)) line = opening.lines.find((l) => l.id === any([...here.lines.keys()]));
      return here.moves.get(here.lines.get(line.id));
    },
    // Joue un coup : { from, to, promotion } ou notation. Retourne le coup de chess.js, ou null s'il est illégal.
    move(move) {
      try { return chess.move(move); } catch { return null; }
    },
    undo: () => chess.undo(),
    result() {
      if (chess.isCheckmate()) return { winner: chess.turn() === "w" ? "b" : "w", reason: "échec et mat" };
      return chess.isGameOver() ? { winner: null, reason: chess.isStalemate() ? "pat" : "partie nulle" } : null;
    },
  };
  return lesson;
}

// ---------- Coups de Stockfish, en mots ----------
const PIECE = { p: "le pion", n: "le cavalier", b: "le fou", r: "la tour", q: "la dame", k: "le roi" };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const HOME = { w: "1", b: "8" };
const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`);

// Coup du moteur (« e2e4 ») : { from, to, promotion, san }.
export function readMove(fen, uci) {
  const { from, to, promotion, san } = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return { from, to, promotion, san };
}

// Ce que le coup fait sur l'échiquier. Seulement des faits vérifiables dans la position : aucune intention prêtée au moteur.
export function describeMove(fen, uci) {
  const chess = new Chess(fen);
  const from = uci.slice(0, 2);
  const other = chess.turn() === "w" ? "b" : "w";
  const threat = chess.attackers(from, other).map((s) => VALUE[chess.get(s).type]);
  const guarded = chess.attackers(from, chess.turn()).length > 0;
  const move = chess.move({ from, to: uci.slice(2, 4), promotion: uci[4] });
  if (chess.isCheckmate()) return "Échec et mat.";
  const facts = [];
  if (move.san.startsWith("O-O")) facts.push("met le roi à l'abri et rapproche une tour du centre");
  if (move.captured) facts.push(`prend ${PIECE[move.captured]} en ${move.to}`);
  if (move.promotion) facts.push(`transforme le pion : ${PIECE[move.promotion]}`);
  if (move.piece !== "k" && threat.length && (!guarded || Math.min(...threat) < VALUE[move.piece]) && !chess.attackers(move.to, other).length) facts.push(`met à l'abri ${PIECE[move.piece]}, qui était en danger`);
  if (!move.captured && "nb".includes(move.piece) && from[1] === HOME[move.color]) facts.push(`développe ${PIECE[move.piece]}`);
  if (chess.inCheck()) facts.push("donne échec");
  const targets = chess.board().flat().filter((p) => p && p.color === other && p.type !== "k" && chess.attackers(p.square, move.color).includes(move.to)
    && (VALUE[p.type] > VALUE[move.promotion ?? move.piece] || !chess.attackers(p.square, other).length));
  if (targets.length) facts.push(`attaque ${list(targets.map((p) => `${PIECE[p.type]} en ${p.square}`))}`);
  if (!facts.length && move.piece === "p" && "de".includes(move.to[0]) && "45".includes(move.to[1])) facts.push("occupe le centre");
  if (!facts.length) return "";
  const text = list(facts);
  return `Ce coup ${text}.`;
}

// Évaluation lue pour le joueur (ou pour who) : « +1,2 » (en pions) ou « mat en 3 ».
export function scoreText({ score, mate }, who = "toi") {
  if (mate !== null && mate !== undefined) return mate > 0 ? `mat en ${mate} pour ${who}` : `mat en ${Math.abs(mate)} contre ${who}`;
  const tenths = Math.round(score / 10);
  const sign = tenths > 0 ? "+" : tenths < 0 ? "−" : "";
  return sign + (Math.abs(tenths) / 10).toFixed(1).replace(".", ",");
}

// Jugement d'un coup hors répertoire, d'après la perte en centipions.
export function judge(loss) {
  if (loss < 50) return "good";
  return loss < 150 ? "weak" : "bad";
}
