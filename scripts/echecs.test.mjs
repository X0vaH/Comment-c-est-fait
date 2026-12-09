// Logique pure des échecs : niveaux, cadences, horloge, partie. node --test scripts/echecs.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTROLS, createClock } from "../src/echecs/clock.js";
import { LEVELS, pickMove } from "../src/echecs/levels.js";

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
