// Mouvement d'une création (model.motion) : calcul, puis la page construite de la locomotive dans Chrome sans tête.
// node scripts/test-motion.mjs
import { check, clean, close, drive } from "./page-harness.mjs";
import { MOTION, motion } from "../creations/locomotive-hall/model.mjs";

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
close();
