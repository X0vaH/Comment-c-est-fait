// Règles des dames et du donjon. node --test scripts/jeux.test.mjs
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { APPS } from "../src/apps.mjs";
import { PROJECTS } from "../src/apps/_commun/profil.js";
import { coords, createGame, numberAt, startPosition } from "../src/apps/dames/damier.js";
import { draw, newDungeon, restore, step, winnable } from "../src/apps/donjon/donjon.js";
import { LEVELS } from "../src/apps/echecs/levels.js";

const b = { color: "b", king: false }, n = { color: "n", king: false }, B = { color: "b", king: true }, N = { color: "n", king: true };
const at = (board, turn = "b") => createGame({ start: { board, turn } });
const to = (game, from) => game.destinations(from).map((d) => d.to).sort((x, y) => x - y);

test("échecs : chaque niveau fixe la limite de force, pour ne pas garder celle du niveau d'avant", () => {
  for (const l of LEVELS) assert.equal(typeof l.options.UCI_LimitStrength, "boolean", String(l.elo));
});

test("projets : noms uniques, dépôts GitHub, images présentes, applis existantes", () => {
  assert.equal(new Set(PROJECTS.map((p) => p.id)).size, PROJECTS.length);
  for (const p of PROJECTS) {
    assert.match(p.repo, /^https:\/\/github\.com\/X0vaH\/[\w-]+$/);
    for (const [file] of p.images ?? []) assert.ok(existsSync(new URL(`../src/apps/projets/images/${file}`, import.meta.url)), file);
    if (p.app) assert.ok(APPS.some((a) => a.id === p.app), p.app);
  }
});

// ---------- Dames ----------
test("dames : notation Manoury, aller-retour sur les 50 cases", () => {
  assert.deepEqual([coords(1), coords(5), coords(6), coords(50)], [[0, 1], [0, 9], [1, 0], [9, 8]]);
  for (let i = 1; i <= 50; i++) assert.equal(numberAt(...coords(i)), i);
  assert.equal(numberAt(0, 0), null);
  assert.equal(numberAt(-1, 2), null);
});

test("dames : 20 pions chacun, les blancs commencent, coups refusés", () => {
  const g = createGame();
  assert.deepEqual([g.count("b"), g.count("n"), g.turn()], [20, 20, "b"]);
  assert.deepEqual(to(g, 34), [29, 30]);
  for (const [from, dest] of [[35, 31], [16, 21], [25, 20], [35, 51]]) assert.equal(g.move(from, dest), false);
  assert.ok(g.move(35, 30) && g.move(16, 21));
  assert.equal(g.turn(), "b");
});

test("dames : prise d'un pion, aussi vers l'arrière", () => {
  const g = at({ ...startPosition(), 24: null, 30: n });
  assert.ok(g.move(35, 24));
  assert.equal(g.piece(30), null);
  assert.deepEqual(to(at({ 23: b, 28: n }), 23), [18, 19, 32]);
});

test("dames : une rafle prend toutes les pièces du chemin et s'arrête au bout", () => {
  const g = at({ 37: b, 31: n, 21: n, 1: n });
  assert.ok(!to(g, 37).includes(26), "pas d'arrêt au milieu");
  assert.ok(g.move(37, 17));
  assert.deepEqual([g.piece(31), g.piece(21), g.count("n")], [null, null, 1]);
});

test("dames : une rafle peut revenir sur sa case de départ", () => {
  const g = at({ 33: b, 29: n, 19: n, 18: n, 28: n, 1: n });
  assert.ok(to(g, 33).includes(33));
  assert.ok(g.move(33, 33));
  assert.deepEqual([g.count("n"), g.piece(33)?.color], [1, "b"]);
});

test("dames : la dame glisse, prend de loin, et ne saute ni deux pièces ni les siennes", () => {
  assert.deepEqual(to(at({ 28: B, 17: b, 33: b, 5: n, 32: b }), 28), [10, 14, 19, 22, 23].filter((x) => x !== 5));
  const far = at({ 46: B, 28: n });
  assert.ok(to(far, 46).includes(5) && to(far, 46).includes(23) && !to(far, 46).includes(28));
  assert.ok(far.move(46, 14));
  assert.equal(far.count("n"), 0);
  assert.deepEqual(to(at({ 46: B, 32: n, 28: n }), 46), [37, 41]);
});

test("dames : promotion, et annulation qui rend une dame prise", () => {
  const up = at({ 10: b, 30: n });
  assert.ok(up.move(10, 5) && up.piece(5).king);
  const g = at({ 35: b, 30: N, 1: n });
  assert.ok(g.move(35, 24) && g.undo());
  assert.deepEqual([g.piece(30), g.piece(35), g.piece(24), g.turn()], [N, b, null, "b"]);
  assert.equal(g.undo(), false);
});

test("dames : fin de partie sans pièce ou sans coup, et sauvegarde", () => {
  assert.equal(at({ 35: b }, "n").winner(), "b");
  assert.equal(at({ 6: b, 1: n, 46: n }).winner(), "n", "pion bloqué");
  const g = createGame();
  g.move(35, 30);
  g.move(16, 21);
  const copy = createGame(JSON.parse(JSON.stringify(g)));
  assert.deepEqual([copy.piece(30), copy.piece(21), copy.turn()], [b, n, "b"]);
  assert.throws(() => createGame({ moves: [[35, 1]] }));
});

// ---------- Donjon ----------
// Générateur répétable
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const small = (over) => ({ width: 20, height: 10, hero: [5, 5], blocks: [], treasures: [[19, 9]], traps: [], monster: [0, 0], ...over });

test("donjon : 300 donjons au hasard, une case par élément, toujours gagnables", () => {
  for (let i = 0; i < 300; i++) {
    const d = newDungeon(seeded(i));
    assert.ok(d.width >= 20 && d.width < 40 && d.height >= 10 && d.height < 20);
    const all = [d.hero, d.monster, ...d.blocks, ...d.treasures, ...d.traps].map(String);
    assert.equal(all.length, 52);
    assert.equal(new Set(all).size, 52);
    assert.ok(winnable(d));
    assert.ok(restore(JSON.parse(JSON.stringify(d))));
  }
});

test("donjon : bords et murs arrêtent le héros, un trésor se ramasse", () => {
  assert.deepEqual(step(small({ hero: [0, 5], monster: [10, 0] }), "gauche").dungeon.hero, [0, 5]);
  assert.deepEqual(step(small({ blocks: [[6, 5]] }), "droite").dungeon.hero, [5, 5]);
  const t = step(small({ treasures: [[6, 5], [19, 9]] }), "droite");
  assert.deepEqual([t.dungeon.treasures, t.end], [[[19, 9]], null]);
});

test("donjon : victoire, piège, monstre", () => {
  assert.equal(step(small({ treasures: [[6, 5]] }), "droite").end, "victoire");
  assert.equal(step(small({ traps: [[6, 5]] }), "droite").end, "piège");
  assert.equal(step(small({ monster: [6, 5] }), "droite").end, "monstre");
  assert.equal(step(small({ monster: [6, 5] }), "attendre").end, "monstre");
  assert.equal(step(small({ monster: [6, 5] }), "gauche").end, null, "on peut fuir");
});

test("donjon : le monstre s'aligne en hauteur puis en largeur ; murs, pièges et trésors l'arrêtent", () => {
  const go = (over) => step(small({ monster: [2, 2], ...over }), "attendre").dungeon.monster;
  assert.deepEqual(go({}), [2, 3]);
  assert.deepEqual(go({ monster: [2, 5] }), [3, 5]);
  for (const list of ["blocks", "traps", "treasures"]) assert.deepEqual(go({ [list]: [[2, 3], [19, 9]] }), [2, 2], list);
});

test("donjon : dessin de la bonne taille ; sauvegarde abîmée refusée", () => {
  const lines = draw(small()).map((runs) => runs.map((r) => r.text).join(""));
  assert.equal(lines.length, 12);
  assert.ok(lines.every((l) => l.length === 44));
  assert.ok(lines[6].slice(12, 14) === "HH");
  for (const bad of [null, {}, small({ hero: [99, 0] }), small({ treasures: [] }), small({ blocks: "x" })]) assert.equal(restore(bad), null);
});
