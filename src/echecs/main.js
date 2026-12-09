// Page des échecs : assemble la partie, l'horloge, le moteur et l'échiquier.
import { Chess } from "./chess.js";

document.body.dataset.ready = new Chess().fen().startsWith("rnbqkbnr/") ? "oui" : "non";
