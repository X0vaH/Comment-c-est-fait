// Barre d'évaluation, à gauche de l'échiquier : la part blanche est l'avantage des blancs.
import { make } from "../_commun/app.js";

const KEY = "ccf-echecs-barre";
let on = true;
try { on = localStorage.getItem(KEY) !== "non"; } catch {}
export const barSetting = {
  get on() { return on; },
  toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? "oui" : "non"); } catch {}
  },
};

// Évaluation du point de vue des blancs : { share (0 à 100), text, winner }. result : résultat de la partie, ou null.
export function readEval(found, result) {
  if (result) return { share: result.winner ? (result.winner === "w" ? 100 : 0) : 50, text: result.winner ? (result.winner === "w" ? "1-0" : "0-1") : "½", ahead: result.winner ?? "w" };
  const side = found.fen.split(" ")[1] === "w" ? 1 : -1;
  const score = found.score * side;
  const ahead = score >= 0 ? "w" : "b";
  if (found.mate !== null) return { share: ahead === "w" ? 100 : 0, text: `M${Math.abs(found.mate)}`, ahead };
  // Chances de gain selon l'avantage (courbe publiée par Lichess) ; une partie sans mat ne remplit jamais la barre.
  const share = Math.round(100 / (1 + Math.exp(-0.00368208 * score)));
  return { share: Math.min(97, Math.max(3, share)), text: (Math.abs(score) / 100).toFixed(1).replace(".", ","), ahead };
}

// Entoure l'échiquier. show(game, flipped) suit la position ; l'ancienne valeur reste affichée pendant l'analyse.
export function createEvalBar(boardRoot, analyst) {
  const bar = make("div", "ch-eval");
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", "Évaluation : analyse en cours");
  const white = make("div", "ch-eval-white");
  const label = make("span", "ch-eval-text");
  bar.append(white, label);
  const stage = make("div", "ch-stage");
  boardRoot.replaceWith(stage);
  stage.append(bar, boardRoot);
  let wanted = null;

  return {
    async show(game, flipped) {
      const fen = game.fen();
      wanted = fen;
      bar.hidden = !on;
      bar.classList.toggle("flipped", flipped);
      if (!on) return;
      const result = game.result();
      const found = result ? null : await analyst.analyse(fen);
      if (wanted !== fen || (!result && !found)) return;
      const { share, text, ahead } = readEval(found, result);
      white.style.height = `${share}%`;
      label.textContent = text;
      label.classList.toggle("top", (ahead === "w") === flipped);
      label.classList.toggle("on-white", ahead === "w");
      bar.setAttribute("aria-label", `Évaluation : ${text}${share === 50 ? "" : `, avantage aux ${ahead === "w" ? "blancs" : "noirs"}`}`);
    },
  };
}
