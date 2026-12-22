// Niveaux de l'adversaire. Stockfish ne descend pas sous 1320 Elo : 500 et 1000 sont imités (recherche très courte et
// coups au hasard). 1500 et 2000 utilisent UCI_Elo. Chaque niveau fixe UCI_LimitStrength : sinon Stockfish garde celui d'avant. 9999 est la pleine force du moteur allégé. Valeurs de départ, à ajuster.
export const LEVELS = [
  { elo: 500, options: { UCI_LimitStrength: false, "Skill Level": 0 }, go: "depth 1", randomRate: 0.5 },
  { elo: 1000, options: { UCI_LimitStrength: false, "Skill Level": 0 }, go: "depth 3", randomRate: 0.2 },
  { elo: 1500, options: { UCI_LimitStrength: true, UCI_Elo: 1500 }, go: "movetime 500", randomRate: 0 },
  { elo: 2000, options: { UCI_LimitStrength: true, UCI_Elo: 2000 }, go: "movetime 800", randomRate: 0 },
  { elo: 9999, options: { UCI_LimitStrength: false, "Skill Level": 20 }, go: "movetime 1500", randomRate: 0 },
];

// Coup joué : le meilleur du moteur, ou, selon randomRate, un coup légal au hasard (uci : « e2e4 », « e7e8q »).
export function pickMove(level, best, legal, rng = Math.random) {
  if (level.randomRate > 0 && legal.length && rng() < level.randomRate) return legal[Math.floor(rng() * legal.length)];
  return best;
}
