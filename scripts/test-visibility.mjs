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

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
