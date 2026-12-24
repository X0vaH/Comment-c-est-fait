// Section Théorie : l'échiquier guidé. Leçon : on joue une couleur, l'adversaire suit la ligne. Partie libre : on bouge les deux. Les conseils viennent des vidéos (repertoire.js) ; quand elles ne disent rien,
// Stockfish prend le relais (analyst.js), et la page le dit.
import { make } from "../_commun/app.js";
import { drawBoard } from "./board.js";
import { createEvalBar } from "./evalbar.js";
import { toFrench } from "./game.js";
import { OPENINGS } from "./repertoire.js";
import { sounds } from "./sounds.js";
import { createLesson, describeMove, judge, readMove, scoreText } from "./theory.js";

const REPLY_MS = 700; // pause avant la réponse adverse, le temps de voir son propre coup
const VERDICT = { good: "Stockfish le trouve bon aussi", weak: "Stockfish le trouve imprécis", bad: "Stockfish y voit une erreur" };
const SIDE = { w: "les Blancs", b: "les Noirs" };
const FROM_VIDEO = "Selon la vidéo";
const FROM_ENGINE = "Selon Stockfish";
const clockText = (s) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":").replace(/^00:/, "");

export function createTheory(root, { isVisible, analyst }) {
  let opening = OPENINGS[0];
  let lesson = null;
  let both = false; // partie libre : le joueur bouge les deux couleurs
  let ticket = 0; // une réponse (délai ou moteur) d'une position quittée est ignorée
  let free = false; // on a choisi de continuer avec Stockfish
  let verdict = false; // un coup hors vidéo attend : reprendre ou continuer
  let hintShown = false;
  let lastText = [];

  // ---------- Interface ----------
  const button = (text, onClick, main = false) => {
    const b = Object.assign(make("button", `ch-btn${main ? " main" : ""}`, text), { type: "button" });
    b.addEventListener("click", onClick);
    return b;
  };
  const modes = make("div", "th-side");
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "Façon d'apprendre");
  const modeButtons = [["lecon", "Leçon"], ["libre", "Partie libre"]].map(([id, text]) => {
    const b = button(text, () => setMode(id === "libre"));
    b.dataset.mode = id;
    b.setAttribute("aria-pressed", String(id === "lecon"));
    modes.append(b);
    return b;
  });
  const sides = make("div", "th-side");
  sides.setAttribute("role", "group");
  sides.setAttribute("aria-label", "Ouverture");
  const sideButtons = OPENINGS.map((o) => {
    const b = button(`${o.color === "w" ? "Blancs" : "Noirs"} : ${o.short}`, () => choose(o));
    b.dataset.opening = o.id;
    sides.append(b);
    return b;
  });
  const lineField = make("label", "ch-field th-line", "Ligne à étudier");
  const lineSelect = make("select");
  lineSelect.id = "th-line";
  lineField.append(lineSelect);
  const hintField = make("label", "th-hints");
  const hintBox = Object.assign(make("input"), { type: "checkbox", checked: true });
  hintBox.id = "th-hints";
  hintField.append(hintBox, " Montrer les flèches");
  const choice = make("div", "th-choice");
  choice.append(modes, sides, lineField, hintField);

  const boardRoot = make("div", "ch-board-wrap");
  const main = make("div", "th-main");
  main.append(boardRoot);
  const last = make("div", "th-last");
  const now = make("div", "th-now");
  const actions = make("div", "ch-actions");
  const card = make("section", "th-card");
  card.setAttribute("aria-live", "polite");
  card.setAttribute("aria-label", "Conseil");
  card.append(last, now, actions);
  const tools = make("div", "ch-actions");
  const backButton = button("Reculer", () => back());
  tools.append(backButton, button("Recommencer", () => start()));
  const moves = make("ol", "ch-moves");
  moves.setAttribute("aria-label", "Coups joués");
  const about = make("p", "th-about");
  const column = make("div", "th-side-col");
  column.append(card, tools, moves, about);
  const body = make("div", "th-body");
  body.append(main, column);
  root.replaceChildren(choice, body);

  const evalBar = createEvalBar(boardRoot, analyst);
  const board = drawBoard(boardRoot, { onMove: (from, to, promotion) => played(from, to, promotion) });

  // Coup en notation française ; ceux des noirs commencent par « … »
  const name = (san, color = lesson.color) => `${color === "b" ? "…" : ""}${toFrench(san)}`;
  const para = (cls, text) => make("p", cls, text);

  function paint({ interactive = false, hint = null } = {}) {
    board.render(lesson, { flipped: opening.color === "b", interactive, coords: true, hint });
    evalBar.show(lesson, opening.color === "b");
    const hist = lesson.history().map(toFrench);
    moves.replaceChildren(...Array.from({ length: Math.ceil(hist.length / 2) }, (_, i) => make("li", "", hist.slice(2 * i, 2 * i + 2).join(" "))));
    moves.scrollTop = moves.scrollHeight;
    backButton.disabled = !verdict && lesson.history().length < (both || opening.color === "w" ? 1 : 2);
    const line = lesson.line();
    const link = Object.assign(make("a", "", `${opening.video.title} (${clockText(line.at)})`), { href: `https://www.youtube.com/watch?v=${opening.video.id}&t=${line.at}s`, target: "_blank", rel: "noopener noreferrer" });
    about.replaceChildren(`Ligne : ${line.name}. Vidéo de ${opening.video.author} : `, link, ". Explications rédigées pour ce site.");
  }
  function show({ source, title, texts = [], buttons = [] }) {
    last.replaceChildren(...lastText.map((t) => para("", t)));
    now.replaceChildren(...(source ? [make("span", "th-source", source)] : []), make("h2", "", title), ...texts.filter(Boolean).map((t) => (typeof t === "string" ? para("", t) : t)));
    actions.replaceChildren(...buttons);
  }

  // ---------- Déroulement ----------
  const noEngine = () => show({ title: "Stockfish n'a pas pu démarrer", texts: ["Les conseils de la vidéo restent disponibles : recule, ou choisis une autre ligne."], buttons: [button("Ligne suivante", nextLine, true)] });

  function start() {
    ticket++;
    analyst.drop();
    free = false;
    verdict = false;
    hintShown = false;
    lastText = [];
    lesson = createLesson({ opening, both, lineId: both ? opening.lines[0].id : lineSelect.value || null });
    if (isVisible()) sounds.play("start");
    step();
  }
  function setMode(free) {
    both = free;
    lineField.hidden = both;
    for (const b of modeButtons) b.setAttribute("aria-pressed", String((b.dataset.mode === "libre") === both));
    start();
  }
  function choose(next) {
    opening = next;
    for (const b of sideButtons) b.setAttribute("aria-pressed", String(b.dataset.opening === next.id));
    lineSelect.replaceChildren(Object.assign(make("option", "", "Au hasard"), { value: "" }), ...next.lines.map((l) => Object.assign(make("option", "", l.name), { value: l.id })));
    lineSelect.value = next.lines[0].id;
    start();
  }
  function nextLine() {
    const at = opening.lines.indexOf(lesson.line());
    lineSelect.value = opening.lines[(at + 1) % opening.lines.length].id;
    start();
  }
  function back() {
    ticket++;
    analyst.drop();
    const pending = verdict;
    verdict = false;
    hintShown = false;
    lastText = [];
    lesson.undo();
    if (!pending) while (!lesson.mine() && lesson.history().length) lesson.undo();
    step();
  }

  // Montre la suite, selon la position : fin, coup adverse, conseil de la vidéo ou de Stockfish.
  function step() {
    const mine = ++ticket;
    const result = lesson.result();
    if (result) return finished(result);
    if (both) lesson.follow();
    if (lesson.mine()) return lesson.advice().length ? advise() : engineAdvice(mine);
    const reply = lesson.reply();
    if (reply) {
      paint();
      show({ title: lesson.history().length ? "L'adversaire répond…" : "Les Blancs commencent…", texts: lesson.history().length ? [] : [opening.idea] });
      setTimeout(() => {
        if (mine !== ticket) return;
        const move = lesson.move(reply.san);
        opponentPlayed(move, [reply.why, reply.fill ? "La vidéo ne nomme pas ce coup ; il a été vérifié avec Stockfish." : ""]);
      }, REPLY_MS);
      return;
    }
    if (free) return engineReply(mine);
    paint();
    const line = lesson.ending() ?? lesson.line();
    show({
      source: FROM_VIDEO, title: "Fin de la ligne", texts: [`La suite : ${line.plan}`, "Pour continuer la partie, Stockfish joue l'adversaire et te conseille."],
      buttons: [button("Continuer avec Stockfish", () => { free = true; lastText = []; step(); }, true), button("Ligne suivante", nextLine)],
    });
  }
  function opponentPlayed(move, texts) {
    if (isVisible()) sounds.move(move, lesson.result());
    const color = opening.color === "w" ? "b" : "w";
    lastText = [...lastText, `${name(move.san, color)}${texts.some(Boolean) ? `. ${texts.filter(Boolean).join(" ")}` : ""}`];
    step();
  }
  const yourTurn = () => (both ? `Aux ${lesson.turn() === "w" ? "Blancs" : "Noirs"} de jouer` : "À toi de jouer");
  const playThis = (san) => (both ? `${lesson.turn() === "w" ? "Blancs" : "Noirs"} : joue ${name(san)}` : `Joue ${name(san)}`);
  function advise() {
    const [best, ...others] = lesson.advice();
    const visible = hintBox.checked || hintShown;
    paint({ interactive: true, hint: visible ? (both ? [best, ...others] : best) : null });
    if (!visible) return show({ title: yourTurn(), texts: [lesson.history().length < 2 ? opening.idea : ""], buttons: [button("Indice", () => { hintShown = true; advise(); })] });
    const start = both && !lesson.history().length ? `${opening.idea} Bouge les deux couleurs : la flèche foncée est le coup de la vidéo, les pâles sont ses autres coups.` : "";
    show({
      source: best.fill ? "Vérifié avec Stockfish" : FROM_VIDEO, title: playThis(best.san),
      texts: [start, best.why, best.fill && "La vidéo ne nomme pas ce coup.", best.sf && para("th-extra", `Stockfish préfère ${name(best.sf)} ici.`), ...others.map((o) => para("th-also", `Aussi possible, ${name(o.san)}${o.why ? ` : ${o.why}` : ""}`))],
    });
  }
  async function engineAdvice(mine) {
    const fen = lesson.fen();
    paint({ interactive: true });
    const plan = both && lesson.ending() ? `Fin de la ligne de la vidéo. La suite : ${lesson.ending().plan}` : "";
    show({ source: FROM_ENGINE, title: yourTurn(), texts: [plan, "La vidéo ne couvre pas cette position. Stockfish l'analyse…"] });
    const found = await analyst.analyse(fen);
    if (mine !== ticket) return;
    if (!found) return noEngine();
    const visible = hintBox.checked || hintShown;
    if (!visible) return show({ source: FROM_ENGINE, title: yourTurn(), texts: [plan, "La vidéo ne couvre pas cette position."], buttons: [button("Indice", () => { hintShown = true; step(); })] });
    const best = readMove(fen, found.move);
    const who = both ? SIDE[lesson.turn()] : "toi";
    paint({ interactive: true, hint: best });
    show({ source: FROM_ENGINE, title: playThis(best.san), texts: [plan, describeMove(fen, found.move) || "C'est le coup que Stockfish classe premier.", para("th-extra", `Évaluation : ${scoreText(found, who)}. Un chiffre positif est bon pour ${who}, en pions.`)] });
  }
  async function engineReply(mine) {
    const fen = lesson.fen();
    paint();
    show({ source: FROM_ENGINE, title: "L'adversaire réfléchit…" });
    const found = await analyst.analyse(fen);
    if (mine !== ticket) return;
    if (!found) return noEngine();
    opponentPlayed(lesson.move(readMove(fen, found.move)), [describeMove(fen, found.move)]);
  }
  function finished(result) {
    paint();
    const won = result.winner === opening.color;
    show({ title: result.winner ? (won ? "Échec et mat : bravo !" : "Échec et mat contre toi") : `Nulle : ${result.reason}`, texts: [won ? lesson.line().plan : ""], buttons: [button("Ligne suivante", nextLine, true)] });
  }

  // ---------- Coup du joueur ----------
  function played(from, to, promotion) {
    if (verdict || !lesson.mine()) return false;
    const fen = lesson.fen();
    const advice = lesson.advice();
    const { san } = readMove(fen, from + to + (promotion ?? ""));
    const warning = lesson.warning(san);
    const move = lesson.move({ from, to, promotion });
    if (!move) return false;
    const known = advice.find((a) => a.san === san);
    const wasHidden = !hintBox.checked && !hintShown;
    hintShown = false;
    sounds.move(move, lesson.result());
    if (both) {
      playedFreely({ fen, move, known, best: advice[0], warning });
      return true;
    }
    if (known || lesson.result()) {
      lastText = [];
      if (known && wasHidden) lastText = [`Bon coup : ${name(san)}. ${known.why}`];
      step();
      return true;
    }
    assess({ fen, san, uci: from + to + (promotion ?? ""), advice, warning });
    return true;
  }
  // Partie libre : le conseil suivant s'affiche tout de suite ; le verdict d'un coup hors vidéo le rejoint quand il est prêt.
  async function playedFreely({ fen, move, known, best, warning }) {
    const played = name(move.san, move.color);
    const said = known ? known.why : warning ?? (best ? `La vidéo joue ${name(best.san, move.color)}.` : "");
    lastText = [`${played}. ${said}`.trim()];
    step();
    if (known || lesson.result()) return;
    const mine = ticket;
    const after = lesson.fen();
    const before = await analyst.analyse(fen);
    const found = before && (await analyst.analyse(after));
    if (mine !== ticket || !found) return;
    const kind = judge(before.score + found.score);
    lastText = [...lastText, before.move === move.from + move.to + (move.promotion ?? "") ? "C'est aussi le premier choix de Stockfish." : `${VERDICT[kind]}${kind === "good" ? "" : ` ; il préfère ${name(readMove(fen, before.move).san, move.color)}`}.`];
    last.replaceChildren(...lastText.map((t) => para("", t)));
  }
  // Coup hors vidéo : Stockfish compare avec le meilleur coup de la position.
  async function assess({ fen, san, uci, advice, warning }) {
    const mine = ++ticket;
    verdict = true;
    lastText = [];
    paint();
    const [best] = advice;
    const said = best ? `La vidéo joue ${name(best.san)}. ${best.why}` : "";
    const again = button("Reprendre le coup", back, true);
    show({ title: name(san), texts: [warning ?? (best ? "Ce coup n'est pas celui de la vidéo." : ""), "Stockfish l'évalue…"], buttons: [again] });
    const before = await analyst.analyse(fen);
    if (mine !== ticket) return;
    const after = before && before.move !== uci ? await analyst.analyse(lesson.fen()) : null;
    if (mine !== ticket) return;
    if (!before || (before.move !== uci && !after)) return show({ title: name(san), texts: [warning ?? "Ce coup n'est pas celui de la vidéo.", said, "Stockfish n'a pas pu démarrer pour l'évaluer."], buttons: [again] });
    const mineAfter = after ? { score: -after.score, mate: after.mate === null ? null : -after.mate } : before;
    const kind = judge(before.score - mineAfter.score);
    const carryOn = () => { verdict = false; free = true; step(); };
    const line = `${VERDICT[kind]} (${scoreText(mineAfter)}${kind === "good" ? "" : `, contre ${scoreText(before)} avec ${name(readMove(fen, before.move).san)}`}).`;
    if (!best && kind === "good") {
      lastText = [`${name(san)} : ${VERDICT.good.toLowerCase().replace("stockfish", "Stockfish")}.`];
      return carryOn();
    }
    show({
      source: best ? "Hors vidéo" : FROM_ENGINE, title: kind === "good" ? `${name(san)} se joue aussi` : `${name(san)} : pas le meilleur`,
      texts: [warning, line, said], buttons: [again, button("Continuer avec Stockfish", carryOn)],
    });
  }

  lineSelect.addEventListener("change", start);
  hintBox.addEventListener("change", () => { if (lesson && !verdict && lesson.mine() && !lesson.result()) step(); });

  return {
    setMode,
    open() { if (!lesson) choose(opening); },
    choose: (openingId, lineId) => {
      choose(OPENINGS.find((o) => o.id === openingId));
      lineSelect.value = lineId ?? "";
      start();
    },
    // La barre d'évaluation vient d'être montrée ou cachée.
    refreshBar: () => { if (lesson) evalBar.show(lesson, opening.color === "b"); },
    lesson: () => lesson,
  };
}
