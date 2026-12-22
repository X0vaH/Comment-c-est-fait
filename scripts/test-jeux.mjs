// Jeux du bureau : dames, donjon (terminal) et échecs, ouverts dans leur fenêtre comme un visiteur. Règles : scripts/jeux.test.mjs
// node scripts/test-jeux.mjs
import { check, clean, close, drive } from "./page-harness.mjs";

const PHONE = ["--width", "390", "--height", "844"];
const LAPTOP = ["--width", "1366", "--height", "650"];
const READY = ["until", "document.body.dataset.ready === 'oui'", 20000];
const open = (id) => [["click", `.dk-icon[data-open=${id}]`], ["until", `document.querySelector('#w-${id} iframe').contentDocument?.body?.dataset.ready === 'oui'`, 20000]];
const inApp = (id, js) => `(() => { const w = document.querySelector('#w-${id} iframe').contentWindow, d = w.document; return ${js}; })()`;
const overflow = "[document.documentElement.scrollWidth, document.documentElement.clientWidth]";
const last = (r) => r.evals.at(-1);

// ---------- Icônes : toutes visibles, même sur un petit portable ----------
const ICONS = `(() => { const d = document.querySelector('.dk').getBoundingClientRect(); const r = [...document.querySelectorAll('.dk-icon')].map((b) => b.getBoundingClientRect()); const hit = (a, b) => a !== b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.top && b.top < a.bottom - 12; return { n: r.length, out: r.filter((x) => x.bottom > d.bottom + 8 || x.right > d.right).length, overlap: r.filter((a) => r.some((b) => hit(a, b))).length, win: document.querySelector('#w-bienvenue').getBoundingClientRect().left >= Math.max(...r.map((x) => x.right)) }; })()`;
const laptop = await drive("index.html", [["wait", 300], ["eval", ICONS], ["size", 1366, 1000], ["wait", 300], ["eval", ICONS]], LAPTOP);
check(laptop.evals.every((x) => x.out === 0 && x.overlap === 0 && x.win) && laptop.evals.length === 2, "icônes toutes visibles, sans se chevaucher ni passer sous Bienvenue", JSON.stringify(laptop.evals));

// ---------- Échecs dans le bureau ----------
const chess = await drive("index.html", [
  ...open("echecs"),
  ["eval", inApp("echecs", `w.echecs.begin({ level: 500, control: "5+0", color: "w" }), 1`)],
  ["until", inApp("echecs", "!!w.echecs.game()"), 20000],
  ["click", "#w-echecs .dk-close"], ["wait", 200],
  ["eval", inApp("echecs", `w.t = w.echecs.game().clock.remaining("w")`)], ["wait", 1200],
  ["eval", inApp("echecs", `w.t - w.echecs.game().clock.remaining("w")`)],
  ["click", ".dk-icon[data-open=echecs]"], ["wait", 1200],
  ["eval", inApp("echecs", `w.t - w.echecs.game().clock.remaining("w")`)],
  ["eval", inApp("echecs", `d.querySelector("[data-resign]").click(), !!d.querySelector("dialog[open]")`)],
  ["eval", inApp("echecs", `d.querySelector("[data-yes]").click(), 1`)],
  ["until", inApp("echecs", "!!w.echecs.game().result()"), 5000],
  ["eval", inApp("echecs", "w.echecs.game().result().reason")],
]);
check(chess.evals[2] === 0, "échecs : fenêtre fermée, l'horloge s'arrête", String(chess.evals[2]));
check(chess.evals[3] > 500, "échecs : fenêtre rouverte, l'horloge repart", String(chess.evals[3]));
check(chess.evals[4] === true && last(chess) === "abandon", "échecs : abandonner fonctionne dans le bureau", String(last(chess)));
clean(chess, "échecs dans le bureau");

// ---------- Dames ----------
const S = "globalThis.dames.game()";
const dames = await drive("dames/index.html", [
  READY, ["click", ".da-setup .btn-main"], ["click", "[data-sq='35']"],
  ["eval", `[...document.querySelectorAll("[data-target]")].map((b) => b.dataset.sq).join()`],
  ["click", "[data-sq='30']"], ["eval", `[${S}.piece(30)?.color, ${S}.turn(), document.querySelector("[role=status]").textContent]`],
  ["eval", "location.reload(), 1"], ["wait", 500], ["until", "globalThis.dames?.game()", 20000], ["eval", `${S}.piece(30)?.color`],
  ["click", "[data-undo]"], ["eval", `[${S}.piece(35)?.color, ${S}.turn()]`],
  ["key", "ArrowRight", "[data-sq='31']"], ["eval", "document.activeElement.dataset.sq"],
  ["eval", overflow],
], PHONE);
check(dames.evals[0] === "30", "dames : cases accessibles surlignées", dames.evals[0]);
check(JSON.stringify(dames.evals[1]?.slice(0, 2)) === '["b","n"]' && /Joueur 2/.test(dames.evals[1]?.[2]), "dames : coup joué, au tour du joueur 2", JSON.stringify(dames.evals[1]));
check(dames.evals[3] === "b", "dames : la partie reprend après rechargement", dames.evals[3]);
check(JSON.stringify(dames.evals[4]) === '["b","b"]', "dames : annuler le coup", JSON.stringify(dames.evals[4]));
check(dames.evals[5] === "32", "dames : flèches du clavier", dames.evals[5]);
check(last(dames)?.[0] <= last(dames)?.[1], "dames, 390 px : pas de défilement horizontal", String(last(dames)));
clean(dames, "dames");

// ---------- Donjon ----------
const D = "globalThis.donjon.state()";
const near = `globalThis.donjon.load({ width: 20, height: 10, hero: [5, 5], blocks: [], treasures: [[6, 5], [8, 5]], traps: [], monster: [19, 0] }), 1`;
const donjon = await drive("donjon/index.html", [
  READY, ["eval", `[!!${D}, document.activeElement.className]`],
  ["eval", near], ["key", "ArrowRight", ".tm-map"], ["eval", `[${D}.hero.join(), ${D}.treasures.length, document.querySelector("[role=status]").textContent]`],
  ["key", "Escape", ".tm-map"], ["eval", `[!${D}, document.activeElement.tagName]`],
  ["eval", `(() => { const i = document.querySelector("input"); for (const c of ["aide", "<b>x</b>", "donjon"]) { i.value = c; i.form.requestSubmit(); } return [document.querySelector(".tm-screen").textContent.includes("regles"), document.querySelectorAll(".tm-screen b").length, ${D}?.hero.join()]; })()`],
  ["click", "[data-act=droite]"], ["click", "[data-act=droite]"],
  ["eval", `[!${D}, /Bravo/.test(document.querySelector(".tm-screen").textContent), localStorage.getItem("ccf-donjon")]`],
]);
check(JSON.stringify(donjon.evals[0]) === '[true,"tm-map"]', "donjon : la partie commence, clavier prêt", JSON.stringify(donjon.evals[0]));
check(JSON.stringify(donjon.evals[2]) === '["6,5",1,"[AH] 1 trésor restant"]', "donjon : flèche, trésor ramassé", JSON.stringify(donjon.evals[2]));
check(JSON.stringify(donjon.evals[3]) === '[true,"INPUT"]', "donjon : Échap ramène à l'invite", JSON.stringify(donjon.evals[3]));
check(JSON.stringify(donjon.evals[4]) === '[true,0,"6,5"]', "terminal : aide, texte jamais lu comme du HTML, partie reprise", JSON.stringify(donjon.evals[4]));
check(JSON.stringify(donjon.evals[5]) === "[true,true,null]", "donjon : victoire avec les boutons, sauvegarde effacée", JSON.stringify(donjon.evals[5]));
clean(donjon, "donjon");
const FIT = `(() => { const m = document.querySelector(".tm-map"), r = m.getBoundingClientRect(); return [m.scrollWidth <= m.clientWidth, r.bottom <= innerHeight, ${overflow}.join("/")]; })()`;
const big = `globalThis.donjon.load({ width: 39, height: 19, hero: [5, 5], blocks: [], treasures: [[6, 6]], traps: [], monster: [19, 0] }), 1`;
for (const [label, size] of [["390 px", PHONE], ["fenêtre", ["--width", "860", "--height", "560"]]]) {
  const r = await drive("donjon/index.html", [READY, ["eval", big], ["wait", 200], ["eval", FIT]], size);
  check(last(r)?.[0] && last(r)[1], `donjon, ${label} : la plus grande carte tient dans l'écran`, JSON.stringify(last(r)));
}
// Dans le bureau : le clavier va au jeu dès l'ouverture.
const desk = await drive("index.html", [...open("donjon"), ["eval", `document.activeElement === document.querySelector("#w-donjon iframe")`]]);
check(last(desk) === true, "donjon : le cadre reçoit le clavier à l'ouverture", String(last(desk)));

close();
