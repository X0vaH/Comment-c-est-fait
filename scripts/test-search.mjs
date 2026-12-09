// Recherche de pièce dans le panneau latéral : pilote la page construite dans Chrome sans tête (scripts/drive.mjs).
// node scripts/test-search.mjs [docs/impreza-2013/index.html]
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = process.argv[2] ?? join(HERE, "../docs/impreza-2013/index.html");
const dir = mkdtempSync(join(tmpdir(), "test-search-"));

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

const STATE = `(()=>{const q=(s)=>document.querySelector(s);const shown=(e)=>!!e&&e.getClientRects().length>0;const input=q('.sb-search');const none=q('.sb-search-none');const a=document.activeElement;const lists=[...document.querySelectorAll('.sb-sys ol')];return {type:input&&input.type,value:input&&input.value,parts:[...document.querySelectorAll('.sb-legend button[data-part]')].filter(shown).map(b=>b.dataset.part),none:shown(none)?none.textContent:null,open:lists.filter(shown).length,lists:lists.length,iso:q('.car').getAttribute('data-iso'),caliper:[...document.querySelectorAll('.car .it[data-p="caliper"]')].filter(shown).length,focus:a&&(a.dataset.part||a.className),throttle:q('[data-throttle]').value,panel:shown(q('.sb-legend'))}})()`;
const type = (text) => [...text].map((c) => ["key", c, ".sb-search"]);
const CLEAR = ["key", "Escape", ".sb-search"];
const BACK = [["key", "Escape", ".sb-sheet-back"], ["wait", 500]];

const main = drive(
  [
    ["eval", STATE],
    ...type("etrier"), ["eval", STATE], CLEAR, ["eval", STATE],
    ...type("ÉTRIER"), ["eval", STATE], CLEAR,
    ...type("caliper"), ["eval", STATE],
    ["key", "ArrowDown", ".sb-search"], ["eval", STATE],
    ["key", "Enter", ":focus"], ["wait", 600], ["eval", STATE],
    ...BACK, CLEAR,
    ...type("zzzz"), ["key", "Enter", ".sb-search"], ["wait", 300], ["eval", STATE], CLEAR, ["eval", STATE],
    ["key", "/", ".sb-stage"], ["eval", STATE],
    ["key", "ArrowRight", ".sb-search"], ["key", "ArrowUp", ".sb-search"], ["key", "End", ".sb-search"], ["wait", 300], ["eval", STATE],
    // pièce masquée, retrouvée par la recherche
    ...type("caliper"), ["scroll", '.sb-legend [data-hide="caliper"]'], ["click", '.sb-legend [data-hide="caliper"]'], ["wait", 300], ["eval", STATE],
    ["key", "Enter", ".sb-search"], ["wait", 600], ["eval", STATE],
    ...BACK, ["eval", STATE],
  ],
  ["--reduced"],
);
if (main.evals.length < 13) {
  console.log(main.out);
  console.log("FAIL  recherche");
  process.exit(1);
}
const [s0, sPlain, sCleared, sUpper, sEn, sDown, sOpen, sNone, sEmpty, sSlash, sArrows, sHidden, sSheet, sClosed] = main.evals;
check(s0.type === "search" && s0.none === null && s0.open === 0, "champ de recherche, listes repliées", `${s0.type} · ${s0.open}`);
for (const [s, word] of [[sPlain, "etrier"], [sUpper, "ÉTRIER"], [sEn, "caliper"]]) check(s.value === word && s.parts.includes("caliper") && s.parts.length < 10, `« ${word} » : caliper visible, le reste écarté`, s.parts.join(","));
check(sCleared.value === "" && sCleared.open === 0, "Échap vide le champ et replie les listes", `« ${sCleared.value} » · ${sCleared.open}`);
check(sDown.focus === "caliper", "↓ : focus sur le premier résultat", sDown.focus);
check(sOpen.iso === "caliper", "Entrée : fiche de l'étrier (data-iso=caliper)", sOpen.iso);
check(!sNone.iso && sNone.none === "Aucune pièce" && !sNone.parts.length, "« zzzz » + Entrée : rien ne s'ouvre, « Aucune pièce »", `${sNone.iso} · ${sNone.none}`);
check(sEmpty.none === null && sEmpty.open === 0 && sEmpty.value === "", "Échap : message retiré, listes repliées");
check(sSlash.focus === "sb-search" && sSlash.value === "", "« / » donne le focus au champ", `${sSlash.focus} · « ${sSlash.value} »`);
check(sArrows.throttle === "0", "les flèches dans le champ ne changent pas l'accélérateur", sArrows.throttle);
check(sHidden.caliper === 0, "pièce masquée depuis le résultat", `${sHidden.caliper}`);
check(sSheet.iso === "caliper" && sSheet.caliper > 0, "pièce masquée trouvée : affichée dans la fiche", `${sSheet.iso} · ${sSheet.caliper}`);
check(!sClosed.iso && sClosed.caliper === 0, "masquée à la fermeture", `${sClosed.caliper}`);
check(/console: clean/.test(main.out), "console propre", main.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

const phone = drive([["key", "/", ".sb-stage"], ["eval", STATE], ...type("caliper"), ["key", "Enter", ".sb-search"], ["wait", 600], ["eval", STATE]], ["--width", "390", "--height", "844"]);
const [p0 = {}, p1 = {}] = phone.evals;
check(p0.panel && p0.focus === "sb-search", "390 px : « / » ouvre le tiroir et donne le focus au champ", `${p0.panel} · ${p0.focus}`);
check(p1.iso === "caliper" && !p1.panel, "390 px : Entrée ouvre la fiche et ferme le tiroir", `${p1.iso} · ${p1.panel}`);

const esc = drive([["key", "/", ".sb-stage"], ...type("zz"), CLEAR, ["eval", STATE], CLEAR, ["eval", STATE]], ["--width", "390", "--height", "844"]);
const [e1 = {}, e2 = {}] = esc.evals;
check(e1.panel && e1.value === "" && e1.focus === "sb-search", "390 px : Échap vide le champ, le tiroir reste ouvert", `${e1.panel} · « ${e1.value} »`);
check(!e2.panel, "390 px : second Échap ferme le tiroir", `${e2.panel}`);

for (const [words, id] of [["pare chocs", "Poutre de pare-chocs avant"], ["maitre cylindre", "Maître-cylindre"]]) {
  const r = drive([...type(words), ["eval", "[...document.querySelectorAll('.sb-legend li:not([hidden]) .sb-fr')].map(e=>e.textContent)"]]);
  check(r.evals[0]?.includes(id), `« ${words} » trouve « ${id} »`, JSON.stringify(r.evals[0]));
}

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
