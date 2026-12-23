// Mouvement d'une création (model.motion) : calcul, puis les pages construites de la locomotive et de la montre dans Chrome sans tête.
// node scripts/test-motion.mjs
import { check, clean, close, drive } from "./page-harness.mjs";
import { MOTION, motion } from "../creations/locomotive-hall/model.mjs";
import * as watch from "../creations/montre-mecanique/model.mjs";

const rest = Object.values(motion(0)).flat();
check(rest.every((v) => Math.abs(v) < 1e-9), "motion(0) est nul : la pose dessinée ne bouge pas");
const turn = Array.from({ length: 3600 }, (_, i) => motion((i / 3600) * Math.PI * 2).crosshead);
const xs = turn.map(([x]) => x);
const stroke = Math.max(...xs) - Math.min(...xs);
check(Math.abs(stroke - 2 * MOTION.crank) < 0.001 && turn.every(([, z, a]) => z === 0 && a === 0), "piston : sur un tour, translation en x égale à la course", `${stroke.toFixed(3)} u`);

const PIN = `document.querySelector('[data-move="conrod"]').getAttribute('transform')`;
const PAGE = "locomotive-hall/index.html";
const run = await drive(PAGE, [["scroll", ".sb-stage"], ["key", "End", ".sb-stage"], ["wait", 600], ["eval", PIN], ["wait", 600], ["eval", PIN]]);
const [a, b] = run.evals;
check(a?.startsWith("matrix(") && a !== b, "sous le régulateur, la bielle bouge");
clean(run, "régulateur");

const still = await drive(PAGE, [["scroll", ".sb-stage"], ["eval", PIN], ["key", "End", ".sb-stage"], ["wait", 600], ["eval", PIN]], ["--reduced"]);
check(still.evals.length === 2 && still.evals[0] === still.evals[1], "mouvement réduit : la bielle ne bouge pas", still.evals[1]);
clean(still, "mouvement réduit");

// Fiche d’une pièce mobile : le piston (petit, grande course), qui reste dans le cadre pendant tout le tour.
const INSIDE = `(()=>{const s=document.querySelector('.sb-stage svg').getBoundingClientRect();return [...document.querySelectorAll('.car .it[data-p="piston"][data-keep]')].every((e)=>{const r=e.getBoundingClientRect();return r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1})&&!!document.querySelector('.car[data-iso="piston"]')})()`;
const sheet = await drive(PAGE, [
  ["until", "(document.querySelectorAll('.sb-fold[aria-expanded=false]').forEach(b=>b.click()),true)"],
  ["scroll", '.sb-legend button[data-part="piston"]'], ["click", '.sb-legend button[data-part="piston"]'], ["key", "End", ".sb-stage"], ["wait", 700],
  ...Array.from({ length: 6 }, () => [["eval", INSIDE], ["wait", 350]]).flat(),
]);
check(sheet.evals.length === 6 && sheet.evals.every(Boolean), "fiche du piston : la pièce isolée reste dans le cadre", sheet.evals.join(" "));
clean(sheet, "fiche");
// Montre : wheel = phase du balancier, 2π = une oscillation = 2 alternances.
const at = (wheel, key) => watch.motion(wheel)[key][2];
check(Object.values(watch.motion(0)).flat().every((v) => Math.abs(v) < 1e-9), "montre : motion(0) est nul");
const beats = Array.from({ length: 6 }, (_, i) => at((i + 0.5) * Math.PI, "escapeWheel") - at((i - 0.5) * Math.PI, "escapeWheel"));
check(beats.every((d) => Math.abs(d - (12 * Math.PI) / 180) < 1e-9), "montre : l'échappement avance de 12° par alternance");
check(at(0.5 * Math.PI, "escapeWheel") === at(0.8 * Math.PI, "escapeWheel"), "montre : hors de l'angle de levée, le rouage est arrêté");
const hours = 7200 * 2 * Math.PI * 2.5; // deux heures de marche, en phase de balancier
const turns = (key) => (at(hours, key) - at(0, key)) / (Math.PI * 2);
check(
  Math.abs(turns("minuteHand") + 2) < 0.001 && Math.abs(turns("hourHand") + 1 / 6) < 0.001 && Math.abs(turns("secondHand") + 120) < 0.001 && Math.abs(turns("barrel") - 0.25) < 0.001,
  "montre : en 2 h, 2 tours de minutes, 1/6 d'heures, 120 de secondes (sens horaire), 1/4 de barillet",
);

const fast = watch.motion(hours, 1); // accéléré : rouage à l'heure, échappement plafonné
check(fast.minuteHand[2] === at(hours, "minuteHand") && fast.balance[2] === at(1, "balance"), "montre, accéléré : les aiguilles suivent la marche, le balancier garde sa vitesse");
check(watch.readout({ speed: 1 }, hours).startsWith("12 h 08 min 34 s"), "montre : l'heure affichée avance de 2 h", watch.readout({ speed: 1 }, hours));
check(watch.drive(0.5).speed === 1 && Math.round(watch.drive(1).speed) === 240 && !watch.drive(0).speed, "montre : arrêt, temps réel au milieu, 240 fois au bout");

const HANDS = `['minuteHand', 'hourHand', 'minuteWheel', 'settingWheel', 'barrel'].map((k) => document.querySelector('[data-move="' + k + '"]').getAttribute('transform')).join('|')`;
const BALANCE = `document.querySelector('[data-move="balance"]').getAttribute('transform')`;
const WATCH = "montre-mecanique/index.html";
const ticking = await drive(WATCH, [["scroll", ".sb-stage"], ["key", "End", ".sb-stage"], ["wait", 900], ["eval", BALANCE], ["wait", 130], ["eval", BALANCE]]);
check(ticking.evals[0]?.startsWith("matrix(") && ticking.evals[0] !== ticking.evals[1], "montre : le balancier bouge");
clean(ticking, "montre");
const hurry = await drive(WATCH, [["scroll", ".sb-stage"], ["key", "End", ".sb-stage"], ["wait", 1500], ["eval", HANDS], ["wait", 1500], ["eval", HANDS]]);
const [before, after] = hurry.evals.map((e) => e.split("|"));
check(before.length === 5 && before.every((m, i) => m !== after[i]), "montre, accéléré : aiguilles, minuterie, renvois et barillet bougent");
clean(hurry, "montre, accéléré");
const stopped = await drive(WATCH, [["scroll", ".sb-stage"], ["eval", BALANCE], ["key", "End", ".sb-stage"], ["wait", 600], ["eval", BALANCE]], ["--reduced"]);
check(stopped.evals.length === 2 && stopped.evals[0] === stopped.evals[1], "montre, mouvement réduit : le balancier ne bouge pas");
clean(stopped, "montre, mouvement réduit");
close();
