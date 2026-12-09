// Logique des échecs : niveaux, cadences, horloge, partie. Testée sur les copies construites (docs/echecs/, après npm run build),
// car la page importe chess.js, copié de vendor/ à la construction. node --test scripts/echecs.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTROLS, createClock } from "../docs/echecs/clock.js";
import { LEVELS, pickMove } from "../docs/echecs/levels.js";

test("niveaux : 500, 1000, 1500, 2000, 9999", () => {
  assert.deepEqual(LEVELS.map((l) => l.elo), [500, 1000, 1500, 2000, 9999]);
});

test("pickMove : les bas niveaux se trompent, le dernier joue toujours le meilleur coup", () => {
  assert.equal(pickMove(LEVELS[0], "e2e4", ["a2a3", "e2e4"], () => 0), "a2a3");
  assert.equal(pickMove(LEVELS[0], "e2e4", ["a2a3", "e2e4"], () => 0.99), "e2e4");
  assert.equal(pickMove(LEVELS[4], "e2e4", ["a2a3", "e2e4"], () => 0), "e2e4");
});

test("cadences : 1 min, 3 + 2, 5, 10, 30 et sans horloge", () => {
  assert.deepEqual(CONTROLS.map((c) => [c.minutes, c.increment]), [[1, 0], [3, 2], [5, 0], [10, 0], [30, 0], [null, 0]]);
});

test("horloge 3 + 2 : 10 s écoulées puis coup → 172 s pour les blancs, les noirs courent", () => {
  let t = 1000;
  const clock = createClock(CONTROLS[1], () => t);
  clock.start("w");
  t += 10000;
  clock.press();
  assert.equal(clock.remaining("w"), 172000);
  t += 5000;
  assert.equal(clock.remaining("b"), 175000);
  assert.equal(clock.flagged(), null);
});

test("horloge : drapeau à zéro, sans horloge rien ne tombe, pause gèle le temps, sauvegarde fidèle", () => {
  let t = 0;
  const clock = createClock(CONTROLS[0], () => t);
  clock.start("w");
  t += 59000;
  assert.equal(clock.flagged(), null);
  clock.pause();
  t += 100000;
  assert.equal(clock.remaining("w"), 1000);
  const saved = JSON.parse(JSON.stringify(clock.toJSON()));
  const again = createClock(CONTROLS[0], () => t, saved);
  assert.equal(again.remaining("w"), 1000);
  again.start("w");
  t += 1000;
  assert.equal(again.flagged(), "w");
  const free = createClock(CONTROLS[5], () => t);
  free.start("w");
  t += 9e9;
  assert.equal(free.remaining("w"), null);
  assert.equal(free.flagged(), null);
});

// ---------- Partie ----------
import { createGame } from "../docs/echecs/game.js";

const play = (game, list) => list.split(" ").every((m) => game.move(m.slice(0, 2), m.slice(2, 4), m[4]));
const base = { level: LEVELS[2], control: CONTROLS[3], color: "w" };

test("partie : mat du berger, pat, triple répétition, matériel insuffisant, abandon", () => {
  const mate = createGame(base);
  assert.ok(play(mate, "e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7"));
  assert.deepEqual(mate.result(), { winner: "w", reason: "échec et mat" });
  assert.equal(createGame({ ...base, start: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1" }).result().reason, "pat");
  const rep = createGame(base);
  play(rep, "g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8");
  assert.deepEqual(rep.result(), { winner: null, reason: "triple répétition" });
  assert.equal(createGame({ ...base, start: "8/8/8/4k3/8/8/4K3/8 w - - 0 1" }).result().reason, "matériel insuffisant");
  const quit = createGame(base);
  quit.resign();
  assert.deepEqual(quit.result(), { winner: "b", reason: "abandon" });
  assert.equal(createGame(base).move("e2", "e5"), false);
});

test("partie : temps écoulé, nulle si l'adversaire ne peut pas mater", () => {
  let t = 0;
  const alone = createGame({ ...base, control: CONTROLS[0], start: "4k3/8/8/8/8/8/P7/4K3 w - - 0 1", now: () => t });
  t += 61000;
  assert.deepEqual(alone.result(), { winner: null, reason: "temps écoulé, l'adversaire ne peut pas mater" });
  const lost = createGame({ ...base, control: CONTROLS[0], start: "4k3/p7/8/8/8/8/8/4K3 w - - 0 1", now: () => t });
  t += 61000;
  assert.deepEqual(lost.result(), { winner: "b", reason: "temps écoulé" });
});

test("partie : une sauvegarde redonne la même position, le même historique et les mêmes temps", () => {
  let t = 0;
  const game = createGame({ ...base, now: () => t });
  t += 4000;
  play(game, "e2e4 e7e5");
  const copy = createGame({ ...JSON.parse(JSON.stringify(game.toJSON())), now: () => t });
  assert.equal(copy.fen(), game.fen());
  assert.deepEqual(copy.history(), ["e4", "e5"]);
  assert.equal(copy.clock.remaining("w"), game.clock.remaining("w"));
  assert.equal(copy.legalFrom("g1").sort().join(), "e2,f3,h3");
  assert.equal(game.legalUci().includes("g1f3"), true);
});
