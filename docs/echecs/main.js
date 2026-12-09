// Page des échecs : assemble la partie, l'horloge, le moteur et l'échiquier.
import { Chess } from "./chess.js";
import { createEngine } from "./engine.js";

document.body.dataset.ready = new Chess().fen().startsWith("rnbqkbnr/") ? "oui" : "non";
const app = document.getElementById("ch-app");
const engine = createEngine("stockfish-19-lite-single.js");
globalThis.echecs = { engine, createEngine };
engine.ready.catch(() => {
  app.textContent = "Le moteur n'a pas pu démarrer. Le jeu doit être ouvert depuis le site.";
  app.setAttribute("role", "alert");
});
