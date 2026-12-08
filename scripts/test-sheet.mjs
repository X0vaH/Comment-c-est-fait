// Fiche pièce isolée : pilote la page construite dans Chrome sans tête (scripts/drive.mjs) et vérifie le comportement.
// node scripts/test-sheet.mjs [docs/impreza-2013/index.html]
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGE = process.argv[2] ?? join(HERE, "../docs/impreza-2013/index.html");
const dir = mkdtempSync(join(tmpdir(), "test-sheet-"));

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

// L'étrier est entièrement caché derrière les pneus et les jantes dans cette vue : on l'ouvre par son bouton de légende.
// Un point de chaque pièce où elle est vraiment au premier plan (le centre de la boîte est souvent couvert).
const HIT = (id) => `(()=>{for(const e of document.querySelectorAll('.car .it[data-p="${id}"]')){const r=e.getBoundingClientRect();for(let j=1;j<20;j++)for(let i=1;i<20;i++){const x=r.left+r.width*i/20,y=r.top+r.height*j/20;const h=document.elementFromPoint(x,y);if(h&&h.closest('.it')===e)return {n:e.dataset.n,fx:i/20,fy:j/20}}}return null})()`;
const probe = drive([["scroll", ".sb-stage"], ["eval", HIT("floor")]]);
const [floorHit] = probe.evals;
check(floorHit, "point visible du plancher", JSON.stringify(probe.evals));
if (!floorHit) {
  console.log(probe.out);
  process.exit(1);
}
const at = (hit) => `.it[data-n="${hit.n}"]`;

const STATE = `(()=>{const svg=document.querySelector('.sb-stage svg');const its=[...svg.querySelectorAll('.car .it')];const shown=its.filter(e=>getComputedStyle(e).display!=='none');const sheet=document.querySelector('.sb-sheet');const links=[...document.querySelectorAll('.sb-sheet a')];return {vb:svg.getAttribute('viewBox'),iso:svg.querySelector('.car').getAttribute('data-iso'),shown:shown.length,total:its.length,shownIds:[...new Set(shown.map(e=>e.dataset.p))],open:!!sheet&&!sheet.hidden&&getComputedStyle(sheet).display!=='none',shops:document.querySelectorAll('.sb-sheet .sb-shop').length,roleEn:document.querySelectorAll('.sb-sheet-role-en').length,en:!!document.querySelector('.sb-sheet .sb-sheet-en'),text:sheet?sheet.textContent:'',links:links.map(a=>[a.target,a.rel,a.textContent]),dialog:sheet?[sheet.getAttribute('role'),(document.getElementById(sheet.getAttribute('aria-labelledby')||'')||{}).tagName]:null,stageTab:document.querySelector('.sb-stage').tabIndex,focus:document.activeElement?(document.activeElement.dataset.part||document.activeElement.className):null}})()`;
const WIDTH = (id) => `(()=>{const svg=document.querySelector('.sb-stage svg');const s=svg.getBoundingClientRect();let x0=1e9,x1=-1e9;for(const e of svg.querySelectorAll('.car .it[data-p="${id}"]')){if(getComputedStyle(e).display==='none')continue;const r=e.getBoundingClientRect();x0=Math.min(x0,r.left);x1=Math.max(x1,r.right)}return (x1-x0)/s.width})()`;
const ZOOM = `(()=>{const svg=document.querySelector('.sb-stage svg');const s=svg.getBoundingClientRect();let x0=1e9,x1=-1e9;for(const e of svg.querySelectorAll('.car .it[data-p="piston"]')){const r=e.getBoundingClientRect();x0=Math.min(x0,r.left);x1=Math.max(x1,r.right)}const t=()=>[...svg.querySelectorAll('.car .it[data-p="piston"]')].map(e=>e.getAttribute('transform')).join('|');const a=t();return new Promise(done=>setTimeout(()=>done({ratio:(x1-x0)/s.width,a,b:t()}),300))})()`;

const main = drive([
  UNFOLD,
  ["scroll", ".sb-stage"],
  ["eval", STATE],
  ["scroll", '.sb-legend button[data-part="caliper"]'],
  ["click", '.sb-legend button[data-part="caliper"]'],
  ["wait", 600],
  ["eval", STATE],
  ["eval", WIDTH("caliper")],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", STATE],
  ["scroll", ".sb-stage"],
  ["click", at(floorHit), floorHit.fx, floorHit.fy],
  ["wait", 600],
  ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 600],
  ["key", "Enter", '.sb-legend button[data-part="piston"]', "Enter"],
  ["wait", 600],
  ["eval", STATE],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", STATE],
  ["scroll", '.sb-legend button[data-part="piston"]'],
  ["click", '.sb-legend button[data-part="piston"]'],
  ["wait", 600],
  ["eval", STATE],
  ["eval", ZOOM],
]);
const [s0, sCal, calWidth, sEsc, sFloor, sPiston, sBack, sPiston2, zoom] = main.evals;
if (main.evals.length < 9) {
  console.log(main.out);
  process.exit(1);
}
check(s0.vb && !s0.iso && s0.shown === s0.total, "état initial : tout visible", `${s0.shown}/${s0.total} · ${s0.vb}`);
check(sCal.iso === "caliper", "clic sur [data-part=caliper] : car[data-iso=caliper]", sCal.iso);
check(sCal.shownIds.length === 1 && sCal.shownIds[0] === "caliper" && sCal.shown >= 1, "seuls les .it[data-p=caliper] visibles", sCal.shownIds.join(","));
check(sCal.vb !== s0.vb, "viewBox changé", sCal.vb);
check(calWidth >= 0.25, "étrier isolé (une instance) : ≥ 25 % de la largeur", `${(calWidth * 100).toFixed(1)} %`);
check(sCal.shown < 4, "une seule instance d'étrier affichée", `${sCal.shown} élément(s)`);
check(sCal.dialog && sCal.dialog[0] === "dialog" && sCal.dialog[1] === "H2", "panneau role=dialog, aria-labelledby vers son h2", JSON.stringify(sCal.dialog));
check(sCal.stageTab === -1 && s0.stageTab === 0 && sEsc.stageTab === 0, "scène hors tabulation pendant l'isolation, rendue ensuite", `${s0.stageTab} → ${sCal.stageTab} → ${sEsc.stageTab}`);
check(sCal.open && sCal.shops === 3, "panneau ouvert avec 3 lignes de magasin", `${sCal.shops} lignes`);
check(sCal.links.length === 3 && sCal.links.every(([t, r]) => t === "_blank" && r.includes("noopener")), "liens target=_blank rel=noopener", JSON.stringify(sCal.links));
check(sEsc.shown === sEsc.total && !sEsc.iso && !sEsc.open, "Échap : tout visible, panneau fermé", `${sEsc.shown}/${sEsc.total}`);
check(sEsc.vb === s0.vb, "Échap : viewBox initial", sEsc.vb);
check(sFloor.iso === "floor" && sFloor.text.includes("Pièce de structure, non vendue en magasin"), "plancher : « Pièce de structure, non vendue en magasin »", sFloor.iso);
check(sCal.roleEn === 0 && sCal.en, "fiche pièce : nom anglais gardé, pas de rôle en anglais", `${sCal.roleEn} .sb-sheet-role-en`);
check(sPiston.iso === "piston" && sPiston.open, "Entrée sur le bouton de légende piston : fiche ouverte", sPiston.iso);
check(!sBack.iso && sBack.focus === "piston", "Échap : focus rendu au bouton piston", sBack.focus);
check(sPiston2.iso === "piston", "clic sur le bouton piston : isolé", sPiston2.iso);
check(zoom.ratio >= 0.25, "piston isolé : ≥ 25 % de la largeur", `${(zoom.ratio * 100).toFixed(1)} %`);
check(zoom.a !== zoom.b, "piston isolé : le transform change en 300 ms");
check(/console: clean/.test(main.out), "console propre", main.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

// Lignes de magasin rendues : nom, prix, date, lien (texte normalisé : espaces insécables → espace)
const ROWS = `[...document.querySelectorAll('.sb-sheet .sb-shop')].map(r=>({name:r.querySelector('.sb-shop-name').textContent,price:r.querySelector('.sb-shop-price').textContent.replace(/\\s/g,' '),date:(r.querySelector('.sb-shop-date')||{}).textContent||null,link:r.querySelector('a')?[r.querySelector('a').textContent,r.querySelector('a').href]:null}))`;
const open = (id) => [["scroll", `.sb-legend button[data-part="${id}"]`], ["click", `.sb-legend button[data-part="${id}"]`], ["wait", 500], ["eval", ROWS], ["key", "Escape", ".sb-sheet-back"], ["wait", 400]];
const PROD = `[...document.querySelectorAll('.sb-sheet .sb-shop')].map(r=>({name:r.querySelector('.sb-shop-name').textContent,product:(r.querySelector('.sb-shop-product')||{}).textContent||null}))`;
const prices = drive([UNFOLD, ...open("oilf"), ...open("hub"), ["scroll", `.sb-legend button[data-part="swlink"]`], ["click", `.sb-legend button[data-part="swlink"]`], ["wait", 500], ["eval", PROD], ["key", "Escape", ".sb-sheet-back"], ["wait", 400], ...open("pad")]);
const [oilf = [], hub = [], sway = [], pad = []] = prices.evals;
const row = (rows, name) => rows.find((r) => r.name === name) ?? {};
for (const [name, price, url, date] of [
  ["PA Super", "10,81 $", "https://pasuper.com/fr/catalogue/product/30bbf52d-8c7f-4461-82b5-106bace08aa9", "2026-12-07"],
  ["Canadian Tire", "9,99 $", "https://www.canadiantire.ca/fr/pdp/filtre-a-huile-fram-extra-guard-ph7317-0175533p.0175533.html", "2026-12-08"],
]) {
  const r = row(oilf, name);
  check(r.price === price && r.date === `relevé le ${date}`, `filtre à huile, ${name} : « ${price} », « relevé le ${date} »`, `${r.price} · ${r.date}`);
  check(r.link && r.link[0] === `Voir chez ${name}` && r.link[1] === url, `filtre à huile, ${name} : « Voir chez ${name} » vers la fiche produit`, JSON.stringify(r.link));
}
const ct = row(hub, "Canadian Tire");
check(ct.price === "Prix non relevé" && !ct.date && ct.link && ct.link[0] === "Chercher chez Canadian Tire", "moyeu, Canadian Tire (prix null) : « Prix non relevé », « Chercher chez Canadian Tire »", JSON.stringify(ct));

const swayCt = sway.find((r) => r.name === "Canadian Tire") ?? {};
check(/biellette/i.test(swayCt.product ?? ""), "biellettes de barre stabilisatrice, Canadian Tire : le produit (biellette) est affiché sous le prix", swayCt.product);

const padLinks = pad.map((r) => r.link?.[0]);
check(pad.length === 3 && ["Ouvrir NAPA", "Chercher chez PA Super", "Voir chez Canadian Tire"].every((l) => padLinks.includes(l)), "plaquettes : 3 magasins, « Ouvrir NAPA », « Chercher chez PA Super » et « Voir chez Canadian Tire »", JSON.stringify(padLinks));

// ---------- Catégorie entière : bouton de titre de système dans la légende ----------
// Ids attendus : boutons de pièce de la section de légende du système ; toutes les instances de ces pièces doivent rester affichées.
const CAT = (sys) => `(()=>{const svg=document.querySelector('.sb-stage svg');const head=document.querySelector('.sb-cat[data-sys="${sys}"]');const ids=[...head.closest('.sb-sys').querySelectorAll('button[data-part]')].map(b=>b.dataset.part);const its=[...svg.querySelectorAll('.car .it')];const vis=e=>getComputedStyle(e).display!=='none';const shown=its.filter(vis);const mine=its.filter(e=>ids.includes(e.dataset.p));const sheet=document.querySelector('.sb-sheet');const a=document.activeElement;return {ids,vb:svg.getAttribute('viewBox'),iso:svg.querySelector('.car').getAttribute('data-iso'),shownIds:[...new Set(shown.map(e=>e.dataset.p))],mine:mine.length,mineShown:mine.filter(vis).length,shown:shown.length,total:its.length,open:!sheet.hidden&&getComputedStyle(sheet).display!=='none',title:(document.getElementById('sb-sheet-title')||{}).textContent||null,roleEn:sheet.querySelectorAll('.sb-sheet-role-en').length,en:!!sheet.querySelector('.sb-sheet-en'),listed:[...sheet.querySelectorAll('[data-sheet-part]')].map(b=>b.dataset.sheetPart),text:sheet.textContent,focus:a?(a.dataset.sys?'sys:'+a.dataset.sys:a.dataset.sheetPart?'part:'+a.dataset.sheetPart:a.className):null}})()`;
const cat = drive([
  UNFOLD,
  ["scroll", ".sb-stage"],
  ["eval", CAT("brake")],
  ["scroll", '.sb-cat[data-sys="brake"]'],
  ["click", '.sb-cat[data-sys="brake"]'],
  ["wait", 600],
  ["eval", CAT("brake")],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", CAT("brake")],
  ["scroll", '.sb-cat[data-sys="exh"]'],
  ["click", '.sb-cat[data-sys="exh"]'],
  ["wait", 600],
  ["eval", CAT("exh")],
  ["click", '.sb-sheet-part[data-sheet-part="muffler"]'],
  ["wait", 600],
  ["eval", CAT("exh")],
  ["click", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", CAT("exh")],
  ["click", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", CAT("exh")],
  ["key", "Enter", '.sb-cat[data-sys="susp"]', "Enter"],
  ["wait", 600],
  ["eval", CAT("susp")],
  ["key", "Escape", ".sb-sheet-back"],
  ["wait", 600],
  ["eval", CAT("susp")],
]);
if (cat.evals.length < 9) {
  console.log(cat.out);
  process.exit(1);
}
const [c0, cBrake, cEsc, cExh, cMuffler, cBack, cClose, cSusp, cSuspEsc] = cat.evals;
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
check(cBrake.iso === "cat:brake", "clic sur « Freins » : car[data-iso=cat:brake]", cBrake.iso);
check(cBrake.ids.length >= 5 && same(cBrake.shownIds, cBrake.ids), "Freins : seules les pièces de freins visibles, toutes présentes", `${cBrake.shownIds.join(",")} / ${cBrake.ids.join(",")}`);
check(cBrake.mineShown === cBrake.mine && cBrake.shown === cBrake.mine, "Freins : toutes les instances affichées", `${cBrake.mineShown}/${cBrake.mine} · ${cBrake.shown} visibles`);
check(cBrake.vb !== c0.vb, "Freins : viewBox changé", `${c0.vb} → ${cBrake.vb}`);
check(cBrake.open && cBrake.title === "Freins" && /Brakes/.test(cBrake.text) && same(cBrake.listed, cBrake.ids), "Freins : panneau catégorie (FR, EN, liste des pièces)", `${cBrake.title} · ${cBrake.listed.length} pièces`);
check(!cEsc.iso && cEsc.shown === cEsc.total && !cEsc.open && cEsc.vb === c0.vb, "Échap : tout visible, viewBox initial, panneau fermé", `${cEsc.shown}/${cEsc.total} · ${cEsc.vb}`);
check(cBrake.roleEn === 0 && cBrake.en, "fiche catégorie : nom anglais gardé, pas de rôle en anglais", `${cBrake.roleEn} .sb-sheet-role-en`);
check(cEsc.focus === "sys:brake", "Échap : focus rendu au titre « Freins »", cEsc.focus);
check(cExh.iso === "cat:exh" && same(cExh.shownIds, cExh.ids) && cExh.mineShown === cExh.mine, "Échappement : seules les pièces d'échappement visibles, toutes instances", cExh.shownIds.join(","));
check(same(cExh.ids, ["header", "cat", "pipe", "reso", "muffler", "tip", "o2"]), "Échappement : header, cat, pipe, reso, muffler, tip, o2", cExh.ids.join(","));
check(same(cExh.listed, cExh.ids) && cExh.title === "Échappement" && /Exhaust/.test(cExh.text), "Échappement : le panneau liste ses pièces", cExh.listed.join(","));
check(cMuffler.iso === "muffler" && cMuffler.open && cMuffler.title === "Silencieux arrière", "clic sur une pièce de la liste : sa fiche", `${cMuffler.iso} · ${cMuffler.title}`);
check(cBack.iso === "cat:exh" && same(cBack.listed, cExh.ids) && cBack.focus === "part:muffler", "« Retour » de la fiche : retour à la catégorie, focus sur la pièce", `${cBack.iso} · ${cBack.focus}`);
check(!cClose.iso && !cClose.open && cClose.shown === cClose.total && cClose.vb === c0.vb && cClose.focus === "sys:exh", "« Retour » de la catégorie : tout fermé, focus au titre", `${cClose.shown}/${cClose.total} · ${cClose.focus}`);
check(cSusp.iso === "cat:susp" && same(cSusp.shownIds, cSusp.ids) && cSusp.title === "Suspension et direction", "Entrée sur « Suspension et direction » : catégorie isolée", cSusp.iso);
check(!cSuspEsc.iso && cSuspEsc.focus === "sys:susp", "Échap : focus rendu au titre « Suspension et direction »", cSuspEsc.focus);
check(/console: clean/.test(cat.out), "catégories : console propre", cat.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

const phone = drive(
  [
    UNFOLD,
    ["scroll", ".sb-drawer"], ["click", ".sb-drawer"],
    ["scroll", '.sb-legend button[data-part="caliper"]'],
    ["click", '.sb-legend button[data-part="caliper"]'],
    ["wait", 600],
    ["eval", `({sw:document.documentElement.scrollWidth,w:390,iso:document.querySelector('.car').getAttribute('data-iso')})`],
    ["key", "Escape", ".sb-sheet-back"],
    ["wait", 400],
    ["scroll", ".sb-drawer"], ["click", ".sb-drawer"],
    ["scroll", '.sb-cat[data-sys="brake"]'],
    ["click", '.sb-cat[data-sys="brake"]'],
    ["wait", 600],
    ["eval", `({sw:document.documentElement.scrollWidth,w:390,iso:document.querySelector('.car').getAttribute('data-iso')})`],
    ["key", "Escape", ".sb-sheet-back"],
    ["wait", 400],
    ["scroll", ".sb-drawer"], ["click", ".sb-drawer"],
    ["scroll", '.sb-cat[data-sys="exh"]'],
    ["click", '.sb-cat[data-sys="exh"]'],
    ["wait", 600],
    ["eval", `({sw:document.documentElement.scrollWidth,w:390,iso:document.querySelector('.car').getAttribute('data-iso')})`],
  ],
  ["--width", "390", "--height", "844"],
);
const p = phone.evals[0] ?? {};
check(p.iso === "caliper", "390 px : fiche ouverte", p.iso);
check(p.sw <= p.w, "390 px : pas de défilement horizontal", `${p.sw} ≤ ${p.w}`);
for (const [q = {}, sys] of [[phone.evals[1], "brake"], [phone.evals[2], "exh"]]) {
  check(q.iso === `cat:${sys}` && q.sw <= q.w, `390 px, catégorie ${sys} : ouverte, pas de défilement horizontal`, `${q.iso} · ${q.sw} ≤ ${q.w}`);
}

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
