// Théorie des échecs : tout le répertoire est rejoué avec les règles. Copies construites (docs/echecs/), comme echecs.test.mjs.
// node --test scripts/theorie.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { Chess } from "../docs/echecs/chess.js";
import { OPENINGS } from "../docs/echecs/repertoire.js";
import { readEval } from "../docs/echecs/evalbar.js";
import { createGame } from "../docs/echecs/game.js";
import { readGames, readStats } from "../docs/echecs/stats.js";
import { soundOf } from "../docs/echecs/sounds.js";
import { createLesson, describeMove, judge, readMove, scoreText } from "../docs/echecs/theory.js";

const words = (s) => (s ?? "").split(" ").filter(Boolean);

test("répertoire : chaque coup est légal, bien noté, et chaque conseil est expliqué", () => {
  for (const opening of OPENINGS) {
    assert.equal(new Set(opening.lines.map((l) => l.id)).size, opening.lines.length);
    for (const line of opening.lines) {
      const chess = new Chess();
      for (const m of words(line.start)) chess.move(m);
      for (const [san, , source] of line.moves) {
        const mine = chess.turn() === opening.color;
        if (source?.sf) assert.ok(chess.moves().includes(source.sf), `${line.id} : ${source.sf}`);
        if (source?.fill) assert.ok(!mine, `${line.id} : un coup conseillé vient toujours de la vidéo`);
        assert.equal(chess.move(san).san, san, line.id);
      }
      assert.notEqual(chess.turn(), opening.color, `${line.id} finit par un coup du joueur`);
      assert.ok(line.plan && line.at > 0);
    }
    for (const { start, san, why } of opening.avoid) {
      const chess = new Chess();
      for (const m of words(start)) chess.move(m);
      assert.ok(chess.moves().includes(san) && why, `${opening.id} : ${san}`);
    }
  }
});

test("leçon : suivre les conseils mène au bout de chaque ligne, toujours avec une explication", () => {
  for (const opening of OPENINGS) for (const line of opening.lines) {
    const lesson = createLesson({ opening, lineId: line.id });
    while (!lesson.ending() && !lesson.result()) {
      const move = lesson.mine() ? lesson.advice()[0] : lesson.reply();
      assert.ok(move, `${line.id} : ${lesson.history().join(" ")}`);
      if (lesson.mine()) assert.ok(move.why, `${line.id} : ${move.san} sans explication`);
      assert.ok(lesson.move(move.san));
    }
    assert.deepEqual(lesson.history(), [...words(line.start), ...line.moves.map((m) => m[0])], line.id);
  }
});

test("leçon : un autre bon coup change de ligne ; avertissement ; annulation", () => {
  const lesson = createLesson({ opening: OPENINGS[0], lineId: "cavalier-a5" });
  for (const m of words("e4 e5 Nf3 Nc6 Bc4 Nf6")) lesson.move(m);
  assert.match(lesson.warning("Nc3"), /d3 d'abord/);
  assert.equal(lesson.warning("d3"), null);
  for (const m of words("d3 Bc5")) lesson.move(m);
  assert.deepEqual(lesson.advice().map((a) => a.san), ["Nc3", "O-O"]);
  lesson.move("O-O");
  assert.equal(lesson.reply().san, "d6");
  assert.equal(lesson.line().id, "roque-d6");
  lesson.undo();
  assert.equal(lesson.mine(), true);
  assert.equal(lesson.move("Qh8"), null);
});

test("Stockfish en mots : seulement ce que montre l'échiquier", () => {
  assert.equal(describeMove("7k/8/5KQ1/8/8/8/8/8 w - - 0 1", "g6g7"), "Échec et mat.");
  assert.equal(describeMove(new Chess().fen(), "g1f3"), "Ce coup développe le cavalier.");
  assert.equal(describeMove("4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1", "c3d5"), "Ce coup prend la dame en d5.");
  assert.equal(readMove("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7a8q").san, "a8=Q+");
  assert.deepEqual([scoreText({ score: 123, mate: null }), scoreText({ score: -3, mate: null }), scoreText({ score: -80, mate: null }), scoreText({ score: 9997, mate: 3 })], ["+1,2", "0,0", "−0,8", "mat en 3 pour toi"]);
  assert.deepEqual([10, 90, 300].map(judge), ["good", "weak", "bad"]);
});

test("sons : un seul par coup, le plus important", () => {
  const sound = (fen, move) => { const c = new Chess(fen); return soundOf(c.move(move), c.isCheckmate() ? { winner: "w" } : c.isGameOver() ? { winner: null } : null); };
  assert.equal(sound(undefined, "e4"), "move");
  assert.equal(sound("4k3/p7/8/3q4/8/2N5/8/4K3 w - - 0 1", "Nxd5"), "capture");
  assert.equal(sound("4k3/8/8/8/8/8/8/4K2R w K - 0 1", "O-O"), "castle");
  assert.equal(sound("4k3/8/8/8/8/8/8/K6R w - - 0 1", "Rh8+"), "check");
  assert.equal(sound("8/P7/8/8/p7/k7/8/4K3 w - - 0 1", "a8=N"), "promote");
  assert.equal(sound("7k/8/5KQ1/8/8/8/8/8 w - - 0 1", "Qg7#"), "mate");
  assert.equal(sound("7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", "Qg6"), "draw");
});

test("barre d'évaluation : toujours du point de vue des blancs", () => {
  const white = "8/8/8/8/8/8/8/8 w - - 0 1";
  const black = "8/8/8/8/8/8/8/8 b - - 0 1";
  assert.deepEqual(readEval({ fen: white, score: 0, mate: null }, null), { share: 50, text: "0,0", ahead: "w" });
  assert.deepEqual(readEval({ fen: black, score: 150, mate: null }, null), { share: 37, text: "1,5", ahead: "b" });
  assert.deepEqual(readEval({ fen: black, score: -9998, mate: -2 }, null), { share: 100, text: "M2", ahead: "w" });
  assert.equal(readEval({ fen: white, score: 5000, mate: null }, null).share, 97);
  assert.equal(readEval(null, { winner: "b" }).share, 0);
  assert.equal(readEval(null, { winner: null }).text, "½");
});

test("à deux sur le même écran : les deux couleurs, annuler, abandon, sauvegarde", () => {
  const game = createGame({ duo: true, turnBoard: true, control: "5+0" });
  assert.equal(game.color, "w");
  assert.ok(game.move("e2", "e4"));
  assert.equal(game.color, "b");
  assert.ok(game.move("e7", "e5"));
  assert.ok(game.undo());
  assert.deepEqual([game.history(), game.color], [["e4"], "b"]);
  const again = createGame(JSON.parse(JSON.stringify(game)));
  assert.deepEqual([again.duo, again.turnBoard, again.fen()], [true, true, game.fen()]);
  again.resign();
  assert.deepEqual(again.result(), { winner: "w", reason: "abandon" });
  assert.equal(createGame({ level: 500, control: "5+0", color: "w" }).undo(), false);
});

test("joueurs : cadences et parties vues par le joueur, données absentes à null", () => {
  assert.deepEqual(readStats({ chess_blitz: { last: { rating: 900 }, record: { win: 3, loss: 1, draw: 1 } }, tactics: {} }), [{ name: "Blitz", rating: 900, best: null, bestDate: null, win: 3, draw: 1, loss: 1, total: 5 }]);
  assert.deepEqual(readStats({}), []);
  const game = (white, black, rules = "chess") => ({ rules, time_class: "rapid", end_time: 1, url: "u", white: { username: "Alice", rating: 1, result: white }, black: { username: "Bob", rating: 2, result: black } });
  const seen = readGames([game("win", "resigned"), game("agreed", "agreed"), game("win", "checkmated", "bughouse")], "bob");
  assert.deepEqual(seen.map((g) => [g.result, g.color, g.rival]), [["draw", "b", "Alice"], ["loss", "b", "Alice"]]);
});

test("partie libre : on bouge les deux couleurs, avec un conseil pour chacune", () => {
  for (const opening of OPENINGS) {
    const lesson = createLesson({ opening, both: true, lineId: opening.lines[0].id });
    let plies = 0;
    for (; lesson.advice().length; plies++) {
      assert.ok(lesson.mine());
      assert.equal(lesson.color, plies % 2 ? "b" : "w");
      assert.ok(lesson.move(lesson.advice().at(-1).san));
      lesson.follow();
    }
    assert.ok(plies > 5 && lesson.ending());
    assert.equal(lesson.line(), lesson.ending());
  }
});
