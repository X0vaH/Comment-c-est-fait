// Une partie : règles (chess.js), horloge et résultat. Aucun accès à la page ni au moteur.
import { Chess } from "./chess.js";
import { CONTROLS, createClock } from "./clock.js";
import { LEVELS } from "./levels.js";

const FRENCH = { K: "R", Q: "D", R: "T", B: "F", N: "C" }; // notation française des pièces
export const toFrench = (san) => san.replace(/[KQRBN]/g, (c) => FRENCH[c]);
const OPPONENT = { w: "b", b: "w" };

// Peut-on encore mater avec ces pièces ? Faux pour un roi seul, ou un roi et un seul fou ou cavalier.
function canMate(chess, color) {
  const pieces = chess.board().flat().filter((p) => p && p.color === color && p.type !== "k");
  return !(pieces.length === 0 || (pieces.length === 1 && "bn".includes(pieces[0].type)));
}

// options : level (niveau ou Elo), control (cadence ou id), color (celle du joueur), start (FEN), now,
// duo (deux joueurs sur le même écran : ni niveau ni couleur) et turnBoard (tourner l'échiquier à chaque coup),
// ou un résultat de toJSON() (moves, clock, over). La partie reprise est mise en pause : appeler resume().
export function createGame(options) {
  const level = typeof options.level === "object" ? options.level : LEVELS.find((l) => l.elo === options.level);
  const control = typeof options.control === "object" ? options.control : CONTROLS.find((c) => c.id === options.control);
  const now = options.now ?? Date.now;
  const duo = options.duo === true;
  const color = duo ? null : options.color;
  // Une sauvegarde abîmée (localStorage) doit échouer ici, pas plus tard dans la page.
  if (!control || (!duo && (!level || (color !== "w" && color !== "b")))) throw new Error("Partie invalide.");
  const saved = options.clock;
  if (saved && !["w", "b"].every((c) => Number.isFinite(saved.left?.[c]) && saved.left[c] >= 0)) throw new Error("Horloge invalide.");
  if (options.moves != null && !Array.isArray(options.moves)) throw new Error("Coups invalides.");
  const start = options.start ?? null;
  const chess = start ? new Chess(start) : new Chess();
  const moves = [];
  for (const m of options.moves ?? []) {
    chess.move(m);
    moves.push(m);
  }
  const clock = createClock(control, now, saved ?? null);
  let over = options.over ?? null;
  if (over && ![null, "w", "b"].includes(over.winner)) throw new Error("Résultat invalide.");
  if (!options.clock) clock.start(chess.turn());

  const game = {
    level,
    control,
    duo,
    turnBoard: duo && options.turnBoard === true,
    // À deux, la couleur du joueur est toujours celle qui a le trait.
    get color() { return color ?? chess.turn(); },
    clock,
    fen: () => chess.fen(),
    turn: () => chess.turn(),
    history: () => chess.history(),
    lastMove: () => chess.history({ verbose: true }).at(-1) ?? null,
    inCheck: () => chess.inCheck(),
    pieceAt: (square) => chess.get(square) ?? null,
    legalFrom: (square) => chess.moves({ square, verbose: true }).map((m) => m.to),
    legalUci: () => chess.moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? "")),
    // Vrai si le coup est légal et joué. Faux après la fin de la partie.
    move(from, to, promotion) {
      if (game.result()) return false;
      let played;
      try {
        played = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      moves.push({ from, to, ...(played.promotion ? { promotion: played.promotion } : {}) });
      clock.press();
      if (game.result()) clock.pause();
      return true;
    },
    // Reprend le dernier coup, à deux seulement. Le temps déjà passé reste passé.
    undo() {
      if (!duo || game.result() || !chess.undo()) return false;
      moves.pop();
      clock.start(chess.turn());
      return true;
    },
    resign() {
      over = { winner: OPPONENT[game.color], reason: "abandon" };
      clock.pause();
    },
    // null tant que la partie continue ; sinon { winner: "w"|"b"|null, reason }
    result() {
      if (over) return over;
      if (chess.isCheckmate()) return { winner: OPPONENT[chess.turn()], reason: "échec et mat" };
      if (chess.isStalemate()) return { winner: null, reason: "pat" };
      if (chess.isInsufficientMaterial()) return { winner: null, reason: "matériel insuffisant" };
      if (chess.isThreefoldRepetition()) return { winner: null, reason: "triple répétition" };
      if (chess.isDraw()) return { winner: null, reason: "règle des 50 coups" };
      const flagged = clock.flagged();
      if (flagged) return canMate(chess, OPPONENT[flagged]) ? { winner: OPPONENT[flagged], reason: "temps écoulé" } : { winner: null, reason: "temps écoulé, l'adversaire ne peut pas mater" };
      return null;
    },
    // Reprend l'horloge d'une partie restaurée.
    resume() {
      if (!game.result()) clock.start(chess.turn());
    },
    toJSON: () => ({ level: level?.elo ?? null, control: control.id, color, duo, turnBoard: game.turnBoard, start, moves: [...moves], clock: clock.toJSON(), over }),
  };
  return game;
}
