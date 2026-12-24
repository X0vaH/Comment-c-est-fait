// Analyste : un Stockfish à pleine force, à part de l'adversaire. Il sert la barre d'évaluation et les conseils de la théorie.
// Une position n'est analysée qu'une fois ; la plus récente passe en premier. Le moteur démarre au premier besoin.
import { createEngine } from "./engine.js";
import { LEVELS } from "./levels.js";

const GO = "movetime 600";
const KEEP = 200; // positions gardées en mémoire

export function createAnalyst(url) {
  const known = new Map(); // position (FEN) → promesse de l'analyse
  let waiting = []; // { fen, resolve }
  let engine = null;
  let busy = false;

  async function work() {
    if (busy) return;
    busy = true;
    try {
      if (!engine) {
        engine = createEngine(url);
        await engine.ready;
        engine.setLevel(LEVELS.at(-1));
      }
      await engine.ready;
      while (waiting.length) {
        const { fen, resolve } = waiting.pop();
        const found = await engine.analyse(fen, GO);
        resolve(found && { fen, ...found });
      }
    } catch {
      drop();
    }
    busy = false;
  }
  function drop() {
    for (const { fen, resolve } of waiting) {
      known.delete(fen);
      resolve(null);
    }
    waiting = [];
  }

  return {
    // { fen, move, score, mate } pour le camp au trait, ou null (abandonnée, ou moteur absent).
    analyse(fen) {
      if (!known.has(fen)) {
        if (known.size >= KEEP) known.delete(known.keys().next().value);
        known.set(fen, new Promise((resolve) => waiting.push({ fen, resolve })));
        work();
      }
      return known.get(fen);
    },
    // Abandonne les positions en attente : la partie est passée à autre chose.
    drop,
  };
}
