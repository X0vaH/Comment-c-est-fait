// Zoom et déplacement dans la figure : pilote la page construite dans Chrome sans tête (scripts/drive.mjs).
// node scripts/test-zoom.mjs [docs/impreza-2013/index.html]
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = process.argv[2] ?? join(HERE, "../docs/impreza-2013/index.html");
const dir = mkdtempSync(join(tmpdir(), "test-zoom-"));

function drive(actions, extra = []) {
  const file = join(dir, `a${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(file, JSON.stringify(actions));
  const run = spawnSync(process.execPath, [join(HERE, "drive.mjs"), PAGE, "--actions", file, ...extra], { encoding: "utf8", timeout: 180000 });
  const out = (run.stdout ?? "") + (run.stderr ?? "");
  const evals = out.split(/\r?\n/).filter((l) => l.startsWith("eval: ")).map((l) => JSON.parse(l.slice(6)));
  return { out, evals, code: run.status };
}

// Les listes du panneau sont repliées au chargement : tout déplier avant de cliquer une pièce.
const UNFOLD = ["until", "(document.querySelectorAll('.sb-fold[aria-expanded=false]').forEach(b=>b.click()),true)"];

let failures = 0;
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
};
const SVG = ".sb-stage svg";
const vb = (s) => s.split(" ").map(Number);
// Même vue, à l'arrondi près : la fin du lissage bouge encore de moins d'un dixième.
const sameView = (a, b) => vb(a).every((v, i) => Math.abs(v - vb(b)[i]) <= 0.15);

// Un point de l'svg où le plancher est au premier plan (fractions de la boîte de l'svg)
const HIT = `(()=>{const s=document.querySelector('${SVG}').getBoundingClientRect();for(const e of document.querySelectorAll('.car .it[data-p="floor"]')){const r=e.getBoundingClientRect();for(let j=2;j<18;j++)for(let i=2;i<18;i++){const x=r.left+r.width*i/20,y=r.top+r.height*j/20;const h=document.elementFromPoint(x,y);if(h&&h.closest('.it')===e)return {fx:(x-s.left)/s.width,fy:(y-s.top)/s.height,w:s.width}}}return null})()`;
const probe = drive([["scroll", ".sb-stage"], ["eval", HIT]]);
const [hit] = probe.evals;
check(hit, "point visible du plancher", JSON.stringify(hit));
if (!hit) {
  console.log(probe.out);
  process.exit(1);
}

// État : viewBox, rect de l'svg, défilement, isolation, panneau, plus grande largeur de viewBox vue depuis l'installation
const WATCH = `(()=>{const svg=document.querySelector('${SVG}');window.__maxW=0;window.__homeW=+svg.getAttribute('viewBox').split(' ')[2];new MutationObserver(()=>{window.__maxW=Math.max(window.__maxW,+svg.getAttribute('viewBox').split(' ')[2])}).observe(svg,{attributes:true,attributeFilter:['viewBox']});return true})()`;
const STATE = `(()=>{const svg=document.querySelector('${SVG}');const r=svg.getBoundingClientRect();const sheet=document.querySelector('.sb-sheet');return {vb:svg.getAttribute('viewBox'),rect:[r.left,r.top,r.width,r.height],sy:scrollY,iso:svg.querySelector('.car').getAttribute('data-iso'),open:!sheet.hidden,zoomed:document.querySelector('.sb-stage').hasAttribute('data-zoomed'),touch:getComputedStyle(svg).touchAction,sel:svg.querySelector('.car').hasAttribute('data-sel'),maxW:window.__maxW}})()`;
const dx = 50 / hit.w;
// Attend la fin du lissage : viewBox stable sur 4 images
const SETTLE = ["until", `new Promise(done=>{const svg=document.querySelector('${SVG}');const a=svg.getAttribute('viewBox');let n=0;const f=()=>{if(svg.getAttribute('viewBox')!==a)return done(false);if(++n>=4)return done(true);requestAnimationFrame(f)};requestAnimationFrame(f)})`, 5000];
const main = drive([
  ["scroll", ".sb-stage"],
  ["eval", WATCH],
  ["eval", STATE],
  ["wheel", SVG, hit.fx, hit.fy, -300],
  ["wait", 700],
  SETTLE,
  ["eval", STATE],
  ["move", SVG, hit.fx, hit.fy],
  ["wait", 100],
  ["eval", STATE],
  ["drag", SVG, hit.fx, hit.fy, hit.fx + dx, hit.fy, 10],
  ["wait", 400],
  SETTLE,
  ["eval", STATE],
  ["click", '.sb-zoom [data-zoom="reset"]'],
  SETTLE,
  ["eval", STATE],
  ["wheel", SVG, 0.5, 0.5, -400],
  ["wait", 300],
  ["wheel", SVG, 0.3, 0.6, 2000],
  ["wait", 300],
  ["wheel", SVG, 0.8, 0.2, 2000],
  ["wait", 800],
  SETTLE,
  ["eval", STATE],
  ["wheel", SVG, 0.5, 0.5, -5000],
  ["wait", 300],
  ["wheel", SVG, 0.5, 0.5, -5000],
  ["wait", 800],
  SETTLE,
  ["eval", STATE],
  ["click", '.sb-zoom [data-zoom="reset"]'],
  SETTLE,
  ["key", "+", ".sb-stage"],
  ["wait", 800],
  SETTLE,
  ["eval", STATE],
  ["key", "-", ".sb-stage"],
  ["wait", 800],
  SETTLE,
  ["eval", STATE],
  // Fiche de l'étrier : sa boîte devient la vue de repos ; on y zoome, ⟲ y revient, Échap rend la voiture entière.
  ["click", '.sb-zoom [data-zoom="in"]'],
  ["wait", 800],
  UNFOLD,
  ["scroll", '.sb-legend button[data-part="caliper"]'],
  ["click", '.sb-legend button[data-part="caliper"]'],
  ["wait", 700],
  SETTLE,
  ["eval", STATE],
  ["scroll", ".sb-stage"],
  ["wheel", SVG, 0.3, 0.5, -300],
  ["wait", 700],
  SETTLE,
  ["eval", STATE],
  ["drag", SVG, 0.3, 0.5, 0.3 + dx, 0.55, 10],
  ["wait", 400],
  SETTLE,
  ["eval", STATE],
  ["click", '.sb-zoom [data-zoom="reset"]'],
  SETTLE,
  ["eval", STATE],
  ["click", '.sb-zoom [data-zoom="out"]'],
  ["wait", 800],
  SETTLE,
  ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 700],
  SETTLE,
  ["eval", STATE],
]);
if (main.evals.length < 16) {
  console.log(main.out);
  process.exit(1);
}
const [, s0, sWheel, sHover, sDrag, sReset, sOut, sMax, sPlus, sMinus, sCal, sCalZoom, sCalDrag, sCalReset, sCalOut, sEsc] = main.evals;
const H = vb(s0.vb);
const W = vb(sHover.vb); // lissage terminé
// Point de l'svg sous le curseur, en unités du viewBox, avant et après (rect de l'svg en px, même proportion)
const under = (box) => [box[0] + hit.fx * box[2], box[1] + hit.fy * box[3]];
const [ax, ay] = under(H);
const [bx, by] = under(W);
check(vb(sWheel.vb)[2] < H[2] * 0.8 && W[2] < H[2] * 0.8, "molette au-dessus de la figure : la largeur du viewBox diminue", `${H[2]} → ${W[2]}`);
check(Math.abs(ax - bx) <= H[2] * 0.02 && Math.abs(ay - by) <= H[3] * 0.02, "le point sous le curseur reste en place (± 2 %)", `(${ax.toFixed(1)}, ${ay.toFixed(1)}) → (${bx.toFixed(1)}, ${by.toFixed(1)})`);
check(sWheel.sy === s0.sy, "la page ne défile pas sous la molette", `${s0.sy} → ${sWheel.sy}`);
check(sWheel.zoomed && sWheel.touch === "none" && s0.touch === "pan-x pan-y", "touch-action : pan-x pan-y au repos, none une fois zoomé", `${s0.touch} → ${sWheel.touch}`);
check(sHover.sel, "survol d'une pièce une fois zoomé : surlignage");
const D = vb(sDrag.vb);
check(D[0] !== W[0] && Math.abs(D[2] - W[2]) < 0.2, "glisser de 50 px : x/y du viewBox changent", `${sWheel.vb} → ${sDrag.vb}`);
check(Math.abs(W[0] - D[0] - 50 / (sDrag.rect[2] / W[2])) < 1.5, "glisser de 50 px : la vue suit le pointeur", `Δx ${(W[0] - D[0]).toFixed(1)}`);
check(!sDrag.iso && !sDrag.open, "un glisser n'ouvre pas de fiche", `iso ${sDrag.iso}`);
check(sameView(sReset.vb, s0.vb) && !sReset.zoomed, "« ⟲ » rend la vue de repos", sReset.vb);
check(sameView(sOut.vb, s0.vb) && sOut.maxW <= H[2] + 0.05, "dézoomer ne dépasse jamais la vue de repos", `${sOut.vb} · largeur max ${sOut.maxW}`);
check(Math.abs(vb(sMax.vb)[2] - H[2] / 10) < 0.2, "zoom maximal : 10× la vue de repos", sMax.vb);
check(vb(sPlus.vb)[2] < H[2] && vb(sMinus.vb)[2] > vb(sPlus.vb)[2], "touches + et − dans la figure", `${sPlus.vb} · ${sMinus.vb}`);
const C = vb(sCal.vb);
check(sCal.iso === "caliper" && !sCal.zoomed && C[2] < H[2], "ouvrir la fiche (zoomé) : vue de l'étrier, zoom remis à zéro", sCal.vb);
const CZ = vb(sCalZoom.vb);
check(sCalZoom.iso === "caliper" && CZ[2] < C[2] * 0.8 && sCalZoom.zoomed, "zoom dans l'étrier isolé", `${sCal.vb} → ${sCalZoom.vb}`);
check(sCalDrag.iso === "caliper" && sCalDrag.vb !== sCalZoom.vb && sCalDrag.open, "glisser dans l'étrier isolé : la vue bouge, la fiche reste", sCalDrag.vb);
check(sameView(sCalReset.vb, sCal.vb), "« ⟲ » avec la fiche ouverte : vue de l'étrier", sCalReset.vb);
check(sameView(sCalOut.vb, sCal.vb), "« − » ne sort pas de la vue de l'étrier", sCalOut.vb);
check(!sEsc.iso && sameView(sEsc.vb, s0.vb) && !sEsc.zoomed, "Échap : voiture entière, vue initiale", sEsc.vb);
check(/console: clean/.test(main.out), "console propre", main.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

// Mouvement réduit : la molette saute directement à la vue visée.
const reduced = drive([["scroll", ".sb-stage"], ["eval", STATE], ["wheel", SVG, 0.5, 0.5, -300], ["wait", 50], ["eval", STATE], ["wait", 500], ["eval", STATE]], ["--reduced"]);
const [r0 = {}, r1 = {}, r2 = {}] = reduced.evals;
check(r1.vb && r1.vb !== r0.vb && r1.vb === r2.vb, "mouvement réduit : saut direct, sans lissage", `${r0.vb} → ${r1.vb} → ${r2.vb}`);

// 390 px : boutons de zoom dans l'écran, pas de défilement horizontal, zoomé ou non, fiche ouverte ou non.
const PHONE = `(()=>{const z=[...document.querySelectorAll('.sb-zoom button')].map(b=>b.getBoundingClientRect());return {sw:document.documentElement.scrollWidth,right:Math.max(...z.map(r=>r.right)),left:Math.min(...z.map(r=>r.left)),size:Math.min(...z.map(r=>Math.min(r.width,r.height))),labels:[...document.querySelectorAll('.sb-zoom button')].map(b=>b.getAttribute('aria-label')),vb:document.querySelector('${SVG}').getAttribute('viewBox'),touch:getComputedStyle(document.querySelector('${SVG}')).touchAction}})()`;
const phone = drive(
  [
    ["scroll", ".sb-stage"],
    ["eval", PHONE],
    ["click", '.sb-zoom [data-zoom="in"]'],
    ["wait", 800],
    SETTLE,
    ["eval", PHONE],
    UNFOLD,
    ["scroll", ".sb-drawer"], ["click", ".sb-drawer"],
    ["scroll", '.sb-legend button[data-part="caliper"]'],
    ["click", '.sb-legend button[data-part="caliper"]'],
    ["wait", 700],
    ["scroll", ".sb-stage"],
    ["click", '.sb-zoom [data-zoom="in"]'],
    ["wait", 800],
    SETTLE,
    ["eval", PHONE],
  ],
  ["--width", "390", "--height", "844"],
);
const [p0 = {}, p1 = {}, p2 = {}] = phone.evals;
check(p0.sw <= 390 && p1.sw <= 390 && p2.sw <= 390, "390 px : pas de défilement horizontal (repos, zoomé, étrier zoomé)", `${p0.sw} · ${p1.sw} · ${p2.sw}`);
check(p0.left >= 0 && p0.right <= 390 && p0.size >= 24, "390 px : boutons de zoom dans l'écran", `${p0.left?.toFixed(0)}–${p0.right?.toFixed(0)} px, ${p0.size?.toFixed(0)} px`);
check(JSON.stringify(p0.labels) === JSON.stringify(["Zoom avant", "Zoom arrière", "Réinitialiser le zoom"]), "boutons : aria-label", JSON.stringify(p0.labels));
check(p0.touch === "pan-x pan-y" && p1.touch === "none" && p1.vb !== p0.vb, "390 px : défilement de page au repos, touch-action none une fois zoomé", `${p0.touch} → ${p1.touch}`);

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
