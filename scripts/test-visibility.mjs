// Masquer / afficher et vue éclatée : pilote la page construite dans Chrome sans tête (scripts/drive.mjs).
// node scripts/test-visibility.mjs [docs/impreza-2013/index.html]
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = process.argv[2] ?? join(HERE, "../docs/impreza-2013/index.html");
const dir = mkdtempSync(join(tmpdir(), "test-visibility-"));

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

// Pièces choisies dans la page : le premier système de freins ou, à défaut, le deuxième de la légende.
const STATE = `(()=>{const q=(s)=>document.querySelector(s);const its=[...document.querySelectorAll('.car .it')];const vis=e=>getComputedStyle(e).display!=='none';const sec=q('.sb-cat[data-sys="brake"]').closest('.sb-sys');const ids=[...sec.querySelectorAll('button[data-part]')].map(b=>b.dataset.part);const of=(id)=>its.filter(e=>e.dataset.p===id);const svg=q('.sb-stage svg');const s=svg.getBoundingClientRect();let out=0;for(const e of its){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.left<s.left-2||r.right>s.right+2||r.top<s.top-2||r.bottom>s.bottom+2)out++}
const p=q('.it[data-piston]');return {total:its.length,shown:its.filter(vis).length,brake:its.filter(e=>ids.includes(e.dataset.p)).length,brakeShown:its.filter(e=>ids.includes(e.dataset.p)&&vis(e)).length,first:ids[0],firstShown:of(ids[0]).filter(vis).length,sys:q('[data-hide-sys="brake"]').getAttribute('aria-pressed'),part:q('.sb-legend [data-hide="'+ids[0]+'"]').getAttribute('aria-pressed'),sheet:(q('.sb-sheet-hide')||{getAttribute:()=>null}).getAttribute('aria-pressed'),showAll:!q('[data-show-all]').disabled,explode:q('[data-explode]').getAttribute('aria-pressed'),note:!q('[data-note]').hidden,iso:q('.car').getAttribute('data-iso'),dim:q('.car').hasAttribute('data-sel'),vb:svg.getAttribute('viewBox'),translated:its.filter(e=>e.style.translate).length,pistonT:p.getAttribute('transform'),pistonS:p.style.translate,out,order:its.map(e=>e.dataset.n).join(),sw:document.documentElement.scrollWidth}})()`;
const FIRST = `.sb-legend button[data-part]`;
const SYS = '[data-hide-sys="brake"]';
const probe = drive([["eval", `document.querySelector('.sb-cat[data-sys="brake"]').closest('.sb-sys').querySelector('button[data-part]').dataset.part`]]);
const [id] = probe.evals;
check(id, "une pièce de freins dans la légende", id);
if (!id) {
  console.log(probe.out);
  process.exit(1);
}
const EYE = `.sb-legend [data-hide="${id}"]`;
const press = (sel) => [["scroll", sel], ["click", sel], ["wait", 500]];

const main = drive([
  UNFOLD,
  ["eval", STATE],
  // système : masquer au clavier
  ["key", "Enter", SYS, "Enter"], ["wait", 400], ["eval", STATE],
  // survol d'une pièce masquée dans la légende, puis sa fiche
  ["scroll", `${FIRST}[data-part="${id}"]`], ["move", `${FIRST}[data-part="${id}"]`, 0.5, 0.5], ["eval", STATE],
  ["click", `${FIRST}[data-part="${id}"]`], ["wait", 500], ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"], ["wait", 500], ["eval", STATE],
  ...press("[data-show-all]"), ["eval", STATE],
  // pièce : depuis la légende, puis depuis sa fiche
  ...press(EYE), ["eval", STATE],
  ...press(EYE), ["eval", STATE],
  ...press(`${FIRST}[data-part="${id}"]`),
  ...press(".sb-sheet-hide"), ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"], ["wait", 500], ["eval", STATE],
  // éclaté (la pièce reste masquée)
  ...press("[data-explode]"), ["wait", 500], ["eval", STATE],
  ["wait", 300], ["eval", STATE],
  ["scroll", ".sb-stage"], ["wheel", ".sb-stage svg", 0.5, 0.5, -300], ["wait", 600], ["eval", STATE],
  ...press(`${FIRST}[data-part="${id}"]`), ["wait", 300], ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"], ["wait", 800], ["eval", STATE],
  ...press("[data-show-all]"), ["eval", STATE],
  ...press("[data-explode]"), ["wait", 500], ["eval", STATE],
]);
if (main.evals.length < 15) {
  console.log(main.out);
  process.exit(1);
}
const [s0, sSys, sHover, sSheet, sClosed, sAll, sPart, sBack, sFromSheet, sPartClosed, sX, sX2, sZoom, sXIso, sXClosed, sXAll, sEnd] = main.evals;
check(s0.shown === s0.total && !s0.showAll && s0.sys === "false" && s0.explode === "false" && !s0.translated, "état initial : tout visible, assemblé", `${s0.shown}/${s0.total}`);
check(sSys.brakeShown === 0 && sSys.shown === sSys.total - sSys.brake && sSys.sys === "true" && sSys.part === "true" && sSys.showAll, "Entrée sur l'œil du système : freins masqués, aria-pressed", `${sSys.shown}/${sSys.total} · ${sSys.sys}`);
check(!sHover.dim, "survol d'une pièce masquée : le reste n'est pas atténué");
check(sSheet.iso === id && sSheet.firstShown > 0 && sSheet.sheet === "true", "fiche d'une pièce masquée : affichée, bouton enfoncé", `${sSheet.iso} · ${sSheet.firstShown}`);
check(!sClosed.iso && sClosed.brakeShown === 0, "fermeture : le masquage revient", `${sClosed.brakeShown}`);
check(sAll.shown === sAll.total && !sAll.showAll && sAll.sys === "false", "« Tout afficher »", `${sAll.shown}/${sAll.total}`);
check(sPart.firstShown === 0 && sPart.part === "true" && sPart.sys === "mixed", "œil d'une pièce : masquée, système « mixed »", `${sPart.part} · ${sPart.sys}`);
check(sBack.shown === sBack.total && sBack.part === "false", "second clic : réaffichée");
check(sFromSheet.iso === id && sFromSheet.firstShown > 0 && sFromSheet.sheet === "true", "masquer depuis la fiche : reste lisible dans la fiche");
check(!sPartClosed.iso && sPartClosed.firstShown === 0 && sPartClosed.part === "true", "puis masquée à la fermeture");
check(sX.explode === "true" && sX.note && sX.translated > 100 && sX.vb !== s0.vb && sX.order !== s0.order, "vue éclatée : éléments déplacés, cadrage et ordre de peinture changés", `${sX.translated} · ${sX.vb}`);
check(sX.out === 0, "éclaté : tout reste dans le cadre", `${sX.out} hors cadre`);
check(sX.firstShown === 0, "éclaté : le masquage tient");
check(sX.pistonS && sX.pistonT !== sX2.pistonT && sX.pistonS === sX2.pistonS, "éclaté : le piston reste animé et décalé", `${sX.pistonS} · ${sX2.pistonT}`);
check(+sZoom.vb.split(" ")[2] < +sX.vb.split(" ")[2], "éclaté : zoom", sZoom.vb);
check(sXIso.iso === id && sXIso.firstShown > 0 && sXIso.out === 0, "éclaté : fiche d'une pièce masquée, dans le cadre", `${sXIso.out} hors cadre`);
check(!sXClosed.iso && sXClosed.vb === sX.vb && sXClosed.firstShown === 0, "fermeture : retour à la vue éclatée", sXClosed.vb);
check(sXAll.shown === sXAll.total && sXAll.out === 0, "éclaté : tout afficher, tout dans le cadre", `${sXAll.out} hors cadre`);
check(sEnd.explode === "false" && !sEnd.translated && !sEnd.note && sEnd.vb === s0.vb && sEnd.order === s0.order, "retour assemblé : positions, cadrage et ordre d'origine", sEnd.vb);
check(/console: clean/.test(main.out), "console propre", main.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

// Transition : en cours après 150 ms ; instantanée en mouvement réduit.
const MOVED = `(()=>{const e=[...document.querySelectorAll('.car .it')].find(e=>Math.abs(+e.dataset.x.split(' ')[1])>100);return getComputedStyle(e).translate})()`;
const move = [["scroll", "[data-explode]"], ["click", "[data-explode]"], ["wait", 150], ["eval", MOVED], ["wait", 900], ["eval", MOVED]];
const [a, b] = drive(move).evals;
check(a && a !== b && a !== "none", "transition douce", `${a} → ${b}`);
const [c, d] = drive(move, ["--reduced"]).evals;
check(c && c === d, "mouvement réduit : instantané", `${c} → ${d}`);

const phone = drive([...press("[data-explode]"), ["wait", 400], ["eval", STATE]], ["--width", "390", "--height", "844"]);
const [p = {}] = phone.evals;
check(p.sw <= 390 && p.out === 0, "390 px, éclaté : pas de défilement horizontal, tout dans le cadre", `${p.sw} · ${p.out}`);

// ---------- Panneau latéral : listes repliées ; tiroir sous 900 px ----------
const PANEL = `(()=>{const q=(s)=>document.querySelector(s);const shown=(e)=>!!e&&e.getClientRects().length>0;const folds=[...document.querySelectorAll('.sb-fold')];const lists=[...document.querySelectorAll('.sb-sys ol')];const aside=q('.sb-legend');const b=q('.sb-drawer');const brake=q('.sb-fold[data-fold="brake"]');return {systems:document.querySelectorAll('.sb-sys').length,folds:folds.length,lists:lists.length,hidden:lists.filter(l=>!shown(l)).length,closed:folds.filter(f=>f.getAttribute('aria-expanded')==='false').length,counts:[...document.querySelectorAll('.sb-sys')].every(s=>s.querySelector('.sb-fold').textContent.includes(String(s.querySelectorAll('li').length))),brake:brake&&brake.getAttribute('aria-expanded'),tag:aside.tagName,left:shown(aside)&&aside.getBoundingClientRect().right<=q('.sb-view').getBoundingClientRect().left,panel:shown(aside),button:shown(b),expanded:b&&b.getAttribute('aria-expanded'),label:b&&b.textContent,iso:q('.car').getAttribute('data-iso'),overflow:getComputedStyle(document.body).overflowY,focus:document.activeElement&&document.activeElement.className,sw:document.documentElement.scrollWidth,sy:scrollY}})()`;
const wide = drive([["eval", PANEL], ["click", '.sb-fold[data-fold="brake"]'], ["eval", PANEL], ["click", '.sb-fold[data-fold="brake"]'], ["eval", PANEL]]);
const [w0 = {}, w1 = {}, w2 = {}] = wide.evals;
check(w0.systems > 0 && w0.folds === w0.systems && w0.lists === w0.systems && w0.hidden === w0.lists && w0.closed === w0.folds, "au chargement : toutes les listes de systèmes sont cachées", `${w0.hidden}/${w0.lists} · ${w0.systems} systèmes`);
check(w0.counts, "chaque bouton de repli porte le nombre de pièces");
check(w0.tag === "ASIDE" && w0.left && !w0.button, "1440 px : panneau à gauche de la figure, pas de bouton « Pièces »");
check(w1.brake === "true" && w1.hidden === w1.lists - 1, "sb-fold ouvre une seule liste", `${w1.hidden}/${w1.lists}`);
check(w2.brake === "false" && w2.hidden === w2.lists, "second clic : liste refermée");
const OPEN = [["scroll", ".sb-drawer"], ["click", ".sb-drawer"], ["wait", 200]];
const narrow = drive(
  [["eval", PANEL], ...OPEN, ["eval", PANEL], UNFOLD, ...press('.sb-legend button[data-part="caliper"]'), ["eval", PANEL], ["key", "Escape", ".sb-sheet-back"], ["wait", 500], ["eval", PANEL],
    ...OPEN, ["key", "Escape", ".sb-drawer-close"], ["wait", 200], ["eval", PANEL],
    ...OPEN, ["size", 1200, 800], ["wait", 400], ["eval", "(scrollTo(0,0),0)"], ["eval", PANEL], ["wheel", "nav.nv", 0.5, 0.5, 600], ["wait", 600], ["eval", PANEL]],
  ["--width", "390", "--height", "844"],
);
const [n0 = {}, n1 = {}, n2 = {}, n3 = {}, n4 = {}, , n5 = {}, n6 = {}] = narrow.evals;
check(!n0.panel && n0.button && n0.expanded === "false" && n0.label === "Pièces" && n0.sw <= 390, "390 px : panneau fermé, bouton « Pièces »", `${n0.panel} · ${n0.label} · ${n0.sw}`);
check(n1.panel && n1.expanded === "true" && n1.sw <= 390, "« Pièces » ouvre le tiroir", `${n1.panel} · ${n1.sw}`);
check(!n2.panel && n2.expanded === "false" && n2.iso === "caliper", "choisir une pièce ferme le tiroir et ouvre la fiche", `${n2.panel} · ${n2.iso}`);
check(!n3.iso && n3.focus === "sb-drawer", "fermer la fiche : focus rendu au bouton « Pièces »", n3.focus);
check(!n4.panel && n4.expanded === "false" && n4.focus === "sb-drawer", "Échap ferme le tiroir, focus au bouton", `${n4.panel} · ${n4.focus}`);
check(n5.panel && !n5.button && n5.overflow !== "hidden" && n6.sy > n5.sy, "après élargissement : panneau visible, la page défile", `${n5.overflow} · ${n5.sy} → ${n6.sy}`);
check(/console: clean/.test(wide.out) && /console: clean/.test(narrow.out), "panneau : console propre");

// Tiroir : voile cliquable, reste de la page inerte, focus gardé au passage de 900 px
const DRAW = `(()=>{const q=(s)=>document.querySelector(s);const b=q('.sb-backdrop');const a=document.activeElement;return {backdrop:!!b&&b.getClientRects().length>0,panel:q('.sb-legend').getClientRects().length>0,inert:['nav.nv','.iso-plate','figcaption'].map(s=>q(s).inert),work:q('.sb-work').inert,iso:q('.car').getAttribute('data-iso'),focus:a&&(a.className||a.tagName)}})()`;
const veil = drive(
  [["eval", DRAW], ...OPEN, ["eval", DRAW], ["click", ".sb-backdrop", 0.97, 0.5], ["wait", 300], ["eval", DRAW],
    ...OPEN, ["size", 1200, 800], ["wait", 400], ["eval", DRAW], ["size", 390, 844], ["wait", 400], ["eval", DRAW], ["size", 1200, 800], ["wait", 400], ["eval", DRAW]],
  ["--width", "390", "--height", "844"],
);
const [v0 = {}, v1 = {}, v2 = {}, v3 = {}, v4 = {}, v5 = {}] = veil.evals;
check(v0.backdrop === false && v0.inert?.every((x) => !x), "tiroir fermé : pas de voile, rien d'inerte", JSON.stringify(v0));
check(v1.backdrop && v1.inert?.every(Boolean) && !v1.work, "tiroir ouvert : voile ; barre, planche et légende inertes", JSON.stringify(v1));
check(!v2.panel && !v2.backdrop && !v2.iso && v2.inert?.every((x) => !x) && v2.focus === "sb-drawer", "toucher le voile ferme le tiroir sans rien activer derrière", JSON.stringify(v2));
check(v3.focus === "sb-search" && !v3.backdrop && v3.inert?.every((x) => !x), "élargir, tiroir ouvert : focus au champ de recherche", JSON.stringify(v3));
check(v4.focus === "sb-drawer", "rétrécir : focus au bouton « Pièces »", v4.focus);
check(v5.focus === "sb-search", "élargir depuis le bouton « Pièces » : focus au champ", v5.focus);
check(/console: clean/.test(veil.out), "voile : console propre");

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
