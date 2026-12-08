// Galerie « Mes véhicules » et liens entre pages : pilote les pages construites dans Chrome sans tête (scripts/drive.mjs).
// node scripts/test-gallery.mjs
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildGallery } from "../src/gallery.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const dir = mkdtempSync(join(tmpdir(), "test-gallery-"));

function drive(page, actions, extra = []) {
  const file = join(dir, `a${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(file, JSON.stringify(actions));
  const run = spawnSync(process.execPath, [join(HERE, "drive.mjs"), page, "--actions", file, ...extra], { encoding: "utf8", timeout: 180000 });
  const out = (run.stdout ?? "") + (run.stderr ?? "");
  const evals = out.split(/\r?\n/).filter((l) => l.startsWith("eval: ")).map((l) => JSON.parse(l.slice(6)));
  return { out, evals, code: run.status };
}

let failures = 0;
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
};

const STATE = `(async()=>{const cards=[...document.querySelectorAll('.mv-card')];const imgs=[...document.images];await Promise.all(imgs.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));return {lang:document.documentElement.lang,theme:document.body.dataset.theme,h1:document.querySelector('h1').textContent,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,cols:new Set(cards.map(c=>Math.round(c.getBoundingClientRect().left))).size,cards:cards.map(c=>({prep:c.dataset.statut==='prep',next:c.classList.contains('mv-next'),links:[...c.querySelectorAll('a')].map(a=>a.getAttribute('href')),buttons:c.querySelectorAll('button,input,form').length,text:c.textContent,img:(c.querySelector('img')||{}).naturalWidth||0})),hrefs:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href'))}})()`;
const abs = (hrefs) => hrefs.filter((h) => /^(\/|[a-z]+:)/i.test(h));

// ---------- Galerie publiée ----------
const light = drive(join(ROOT, "docs/index.html"), [["eval", STATE]]);
const dark = drive(join(ROOT, "docs/dark.html"), [["eval", STATE]]);
const phone = drive(join(ROOT, "docs/index.html"), [["eval", STATE]], ["--width", "390", "--height", "844"]);
const [g = {}] = light.evals, [gd = {}] = dark.evals, [gp = {}] = phone.evals;
const vehicles = JSON.parse(readFileSync(join(ROOT, "vehicles/vehicles.json"), "utf8"));
check(g.lang === "fr-CA" && g.theme === "light" && /Mes véhicules/.test(g.h1) && /My vehicles/.test(g.h1), "galerie claire : fr-CA, « Mes véhicules · My vehicles »", `${g.lang} · ${g.theme} · ${g.h1}`);
check(g.cards?.length === vehicles.length + 1, "une carte par véhicule, plus « Prochain véhicule »", `${g.cards?.length} cartes`);
const imp = g.cards?.find((c) => /Impreza/.test(c.text)) ?? {};
check(JSON.stringify(imp.links) === JSON.stringify(["impreza-2013/index.html"]) && /2013/.test(imp.text) && /FB20/.test(imp.text), "Impreza : titre, année, moteur, lien relatif vers impreza-2013/index.html", JSON.stringify(imp.links));
check(imp.img > 0, "Impreza : aperçu chargé", `${imp.img} px`);
const next = g.cards?.at(-1) ?? {};
check(next.next && /Bientôt : mon prochain véhicule/.test(next.text) && !next.links.length && !next.buttons, "dernière carte « + Prochain véhicule » : texte, sans lien ni formulaire", next.text);
check(g.hrefs?.includes("dark.html") && !abs(g.hrefs).length, "lien vers la galerie sombre, liens relatifs seulement", JSON.stringify(g.hrefs));
check(g.cols >= 2 && g.sw <= g.cw, "1440 px : 2 ou 3 colonnes, pas de défilement horizontal", `${g.cols} colonnes · ${g.sw}/${g.cw}`);
check(gd.theme === "dark" && gd.lang === "fr-CA" && gd.hrefs?.includes("index.html") && gd.cards?.find((c) => /Impreza/.test(c.text))?.links[0] === "impreza-2013/dark.html", "galerie sombre : vers impreza-2013/dark.html et vers la galerie claire", JSON.stringify(gd.hrefs));
check(gd.cards?.find((c) => /Impreza/.test(c.text))?.img > 0, "galerie sombre : aperçu chargé");
check(gp.cols === 1 && gp.sw <= 390, "390 px : une colonne, pas de défilement horizontal", `${gp.cols} colonne(s) · ${gp.sw}`);
for (const r of [light, dark, phone]) check(/console: clean/.test(r.out), "galerie : console propre", r.out.split(/\r?\n/).filter((l) => /console|exception/.test(l)).join(" "));

// ---------- Carte « en préparation » : galerie construite dans un dossier temporaire ----------
mkdirSync(join(dir, "src/page"), { recursive: true });
copyFileSync(join(ROOT, "src/page/gallery.css"), join(dir, "src/page/gallery.css"));
const prep = { slug: "test-auto", titre: "Auto d'essai 2030", title: "Test car 2030", annee: 2030, marque: "", modele: "", moteur: "à compléter", statut: "en préparation", resume_fr: "Figure en préparation.", resume_en: "Drawing in progress." };
buildGallery({ root: dir, vehicles: [...vehicles, prep], theme: "light" });
const tp = drive(join(dir, "docs/index.html"), [["eval", STATE]]);
const [t = {}] = tp.evals;
const card = t.cards?.find((c) => c.prep && /Auto d'essai/.test(c.text)) ?? {};
check(card.prep && /En préparation/.test(card.text) && !card.links.length && /Auto d'essai 2030/.test(card.text), "véhicule « en préparation » : carte grisée « En préparation », sans lien", card.text);
check(t.cards?.length === vehicles.length + 2 && t.cards.at(-1).next, "« Prochain véhicule » reste la dernière carte");

// ---------- Pages des véhicules : retour à la galerie, même thème ----------
const BACK = `[...document.querySelectorAll('.sb-theme a')].map(a=>[a.getAttribute('href'),a.textContent])`;
const [backL = []] = drive(join(ROOT, "docs/impreza-2013/index.html"), [["eval", BACK]]).evals;
const [backD = []] = drive(join(ROOT, "docs/impreza-2013/dark.html"), [["eval", BACK]]).evals;
check(JSON.stringify(backL) === JSON.stringify([["../index.html", "← Mes véhicules"], ["dark.html", "Thème sombre"]]), "page claire : « ← Mes véhicules » vers ../index.html, à côté du thème", JSON.stringify(backL));
check(JSON.stringify(backD) === JSON.stringify([["../dark.html", "← Mes véhicules"], ["index.html", "Thème clair"]]), "page sombre : « ← Mes véhicules » vers ../dark.html", JSON.stringify(backD));

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
