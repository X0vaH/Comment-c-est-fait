// Accueil (bureau) et liens entre pages : pilote les pages construites dans Chrome sans tête (scripts/drive.mjs).
// node scripts/test-gallery.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APPS } from "../src/apps.mjs";
import { buildGallery } from "../src/gallery.mjs";
import { ICON_SETS } from "../src/icons/index.mjs";
import { STYLES } from "../src/styles.mjs";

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
const creations = JSON.parse(readFileSync(join(ROOT, "creations/creations.json"), "utf8"));
const PHONE = ["--width", "390", "--height", "844"];
const clean = (r, label) => check(/console: clean/.test(r.out), `${label} : console propre`, r.out.split(/[\r\n]+/).filter((l) => /console|exception/.test(l)).join(" "));

// ---------- Bureau ----------
const STATE = `(()=>{const d=document.documentElement;return {lang:d.lang,h1:document.querySelector('h1').textContent,icons:[...document.querySelectorAll('.dk-icon span')].map(s=>s.textContent),open:[...document.querySelectorAll('.dk-win')].filter(w=>!w.hidden).map(w=>w.dataset.app),links:[...document.querySelectorAll('.mv-card a')].map(a=>a.getAttribute('href')),imgs:[...document.querySelectorAll('.mv-card img')].map(i=>i.naturalWidth),frame:document.querySelector('#w-site iframe').getAttribute('src'),sw:d.scrollWidth,cw:d.clientWidth}})()`;
const wait = ["wait", 600];
const light = drive(join(ROOT, "docs/index.html"), [wait, ["eval", STATE], ["click", ".dk-icon[data-open=creations]"], wait, ["eval", STATE], ["click", "#w-creations .dk-close"], ["eval", STATE]]);
const [a = {}, b = {}, c = {}] = light.evals;
check(a.lang === "fr-CA" && a.h1 === "Le Bureau", "titre et langue", a.h1);
check(JSON.stringify(a.icons) === JSON.stringify(["Bienvenue", "Mes projets", "Mon CV", "Me contacter", "Mes créations", "Mon site web", "Échecs", "Dames", "Donjon", "Nouveau modèle", "Fond d'écran", "Paramètres"]), "douze icônes", JSON.stringify(a.icons));
check(JSON.stringify(a.open) === '["bienvenue"]' && !a.frame, "au départ : Bienvenue seulement, site non chargé", JSON.stringify(a.open));
check(b.open?.includes("creations") && !c.open?.includes("creations"), "l'icône ouvre la fenêtre, × la ferme", JSON.stringify([b.open, c.open]));
check(b.links?.length === creations.filter((v) => v.statut === "publié").length && b.links.includes("impreza-2013/index.html") && b.imgs.every((w) => w > 0), "une carte liée par création publiée, aperçus chargés", JSON.stringify(b.links));
clean(light, "bureau clair");
// Une icône se déplace à la souris, sans ouvrir sa fenêtre, et garde sa place après un rechargement.
const SPOT = `(()=>{const li=document.querySelector('.dk-icon[data-open=echecs]').parentElement;return [li.offsetLeft,li.offsetTop,!document.getElementById('w-echecs').hidden]})()`;
const moved = drive(join(ROOT, "docs/index.html"), [["eval", "localStorage.clear();1"], wait, ["eval", SPOT], ["drag", ".dk-icon[data-open=echecs]", 0.5, 0.5, 3.5, 0.5], wait, ["eval", SPOT], ["eval", "location.reload();1"], ["wait", 1200], ["eval", SPOT], ["eval", "localStorage.clear();1"]]);
const [, before = [], after = [], , reloaded = []] = moved.evals;
check(after[0] - before[0] > 100 && after[2] === false, "une icône se déplace sans ouvrir sa fenêtre", JSON.stringify([before, after]));
check(reloaded[0] === after[0] && reloaded[1] === after[1], "l'icône garde sa place après rechargement", JSON.stringify(reloaded));
const dark = drive(join(ROOT, "docs/dark.html"), [wait, ["eval", STATE]]);
check(dark.evals[0]?.links.includes("impreza-2013/dark.html"), "bureau sombre : liens du même thème");
const phone = drive(join(ROOT, "docs/index.html"), [wait, ["click", ".dk-icon[data-open=creations]"], wait, ["eval", STATE]], PHONE);
check(phone.evals[0]?.sw <= phone.evals[0]?.cw, "390 px : pas de défilement horizontal", `${phone.evals[0]?.sw}/${phone.evals[0]?.cw}`);
clean(phone, "téléphone");

// ---------- Nouveau modèle : le texte devient un prompt ----------
const FILL = `document.querySelector('#dk-name').value='Une tour';document.querySelector('#dk-wish').value='<b>les ventilateurs</b>';document.querySelector('.dk-form').requestSubmit();document.querySelector('#dk-prompt').value`;
const p = drive(join(ROOT, "docs/index.html"), [wait, ["click", ".dk-icon[data-open=nouveau]"], ["eval", FILL]]);
const prompt = p.evals[0] ?? "";
check(/Une tour/.test(prompt) && prompt.includes("<b>les ventilateurs</b>") && /CLAUDE[.]md/.test(prompt) && !/npm run|collect-data/.test(prompt), "le prompt reprend la demande sans répéter la procédure");

// ---------- Barre des tâches, calendrier et fonds d'écran ----------
const SET = `document.querySelector('input[value="7"]').click();const c=document.querySelector('input[type=color]');c.value='#102030';c.dispatchEvent(new Event('input'));const d=new DataTransfer();d.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>'],'a.svg',{type:'image/svg+xml'}));const i=document.querySelector('[data-wall]');i.files=d.files;i.dispatchEvent(new Event('change'));1`;
const AGAIN = `const d2=new DataTransfer();d2.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>'],'b.svg',{type:'image/svg+xml'}));const j=document.querySelector('[data-wall]');j.files=d2.files;j.dispatchEvent(new Event('change'));1`;
const AFTER = `[document.querySelector('.xp-bar').dataset.style,document.querySelector('.xp-bar').style.getPropertyValue('--bar'),document.querySelectorAll('.dk-walls li').length,!!document.querySelector('.dk-wall'),document.querySelector('.xp-clock').textContent,document.querySelectorAll('.xp-cal li').length]`;
const s = drive(join(ROOT, "docs/index.html"), [wait, ["eval", SET], wait, ["eval", AGAIN], wait, ["eval", "location.reload();1"], ["wait", 1200], ["eval", AFTER]]);
const [style, color, walls, shown, time, events] = s.evals.at(-1) ?? [];
check(style === "7" && color === "#102030", "paramètres gardés après rechargement", `${style} ${color}`);
check(walls === 2 && shown, "anciens fonds d'écran gardés, le dernier affiché", String(walls));
check(/ · /.test(time), "date et heure dans la barre", time);
check(events === creations.filter((v) => v.cree).length && events === creations.length, "chaque création a sa date au calendrier", String(events));

// ---------- Styles du bureau et jeux d'icônes ----------
for (const [set, icons] of Object.entries(ICON_SETS)) check(APPS.every((app) => icons[app.id]) && !/undefined|NaN/.test(JSON.stringify(icons)), `icônes « ${set} » : une par appli`);
const PICK = (name, value) => `document.querySelector('input[name="${name}"][value="${value}"]').click(),1`;
// Fenêtres dans l'espace libre (hors du dock), sans chevauchement en tuiles ; icônes du bon jeu ; dock seulement où il est prévu
const LOOK = `(()=>{const d=document.querySelector('.dk'),r=d.getBoundingClientRect(),v=(n)=>parseInt(getComputedStyle(d).getPropertyValue(n),10)||0;const b=[...document.querySelectorAll('.dk-win')].filter(w=>!w.hidden).map(w=>w.getBoundingClientRect());const hit=(a,c)=>a!==c&&a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1;return {os:document.body.dataset.os,n:b.length,out:b.filter(x=>x.left<r.left+v('--dk-left')||x.right>r.right||x.bottom>r.bottom-v('--dk-bottom')||x.top<r.top).length,over:b.some(a=>b.some(c=>hit(a,c))),icon:document.querySelector('.dk-icon svg').getAttribute('class'),dock:document.querySelector('.dk-dock').getClientRects().length>0,shown:[...document.querySelectorAll('.dk-icon')].filter(i=>i.getClientRects().length).length,sw:document.documentElement.scrollWidth<=document.documentElement.clientWidth}})()`;
const OPEN2 = `for(const i of ['cv','projets'])document.querySelector('.xp-menu [data-open='+i+']').click();1`;
const looks = drive(join(ROOT, "docs/index.html"), [wait, ["eval", OPEN2], ...STYLES.flatMap((s) => [["eval", PICK("style", s.id)], ["wait", 300], ["eval", LOOK]])]);
const seen = looks.evals.filter((e) => e?.os);
for (const [i, s] of STYLES.entries()) {
  const e = seen[i] ?? {};
  check(e.os === s.id && e.n === 3 && e.out === 0 && e.sw && (!s.tiled || !e.over), `style ${s.name} : fenêtres entières à l'écran${s.tiled ? ", côte à côte" : ""}`, JSON.stringify(e));
  check(e.icon === (ICON_SETS[s.icons] ? `ic-${s.icons}` : "") && e.dock === !!s.only && e.shown === (s.only?.length ?? APPS.length), `style ${s.name} : icônes assorties${s.only ? " et dock" : ""}`);
}
clean(looks, "styles");
// Mélange gardé après rechargement ; le lanceur des tuiles ouvre une appli au clavier
const FIND = `(()=>{const f=document.querySelector('#dk-find');f.value='cv';f.dispatchEvent(new Event('input'));f.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return {cv:!document.querySelector('#w-cv').hidden,all:document.querySelectorAll('.dk-icons li:not([hidden])').length}})()`;
const mixed = drive(join(ROOT, "docs/index.html"), [wait, ["eval", PICK("style", "linux-tuiles")], ["eval", PICK("icons", "objets")], ["eval", "location.reload();1"], ["wait", 1200], ["eval", LOOK], ["eval", FIND], ["eval", "localStorage.clear();1"]]);
const [mix = {}, launch = {}] = mixed.evals.filter((e) => typeof e === "object");
check(mix.os === "linux-tuiles" && mix.icon === "ic-objets", "style et icônes mélangés, gardés après rechargement", JSON.stringify(mix));
check(launch.cv && launch.all === APPS.length, "le lanceur ouvre une appli au clavier", JSON.stringify(launch));
const pocket = drive(join(ROOT, "docs/index.html"), [wait, ...STYLES.flatMap((s) => [["eval", PICK("style", s.id)], ["wait", 200], ["eval", LOOK]])], PHONE);
check(pocket.evals.filter((e) => e?.os && e.sw && !e.dock && e.shown === APPS.length).length === STYLES.length, "390 px : chaque style montre toutes les icônes, sans défilement horizontal");

// ---------- Fond « Lignes » : par défaut, tiré par la souris, remplacé par le jaune uni ou un fichier ----------
const LINES = `(()=>{const c=document.querySelector('.dk-lines');if(!c)return null;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=404)h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;return h})()`;
const PLAIN = "document.querySelector('[data-wall-plain]').click();1";
const RESET = "document.querySelector('[data-wall-reset]').click();1";
const l = drive(join(ROOT, "docs/index.html"), [wait, ["eval", LINES], ["wait", 300], ["eval", LINES], ["move", ".dk", 0.6, 0.75], ["wait", 500], ["eval", LINES], ["click", ".dk-theme"], ["wait", 200], ["eval", LINES], ["eval", PLAIN], wait, ["eval", LINES], ["eval", "location.reload();1"], ["wait", 1200], ["eval", LINES], ["eval", RESET], wait, ["eval", LINES], ["eval", SET], wait, ["eval", LINES]], ["--reduced"]);
const [first, still, pulled, night, , plain, , kept, , back, , file] = l.evals;
check(first && first === still, "fond Lignes par défaut, immobile si le système demande moins de mouvement", JSON.stringify([first, still]));
check(pulled && pulled !== still, "la souris tire les lignes");
check(night && night !== pulled, "le thème sombre change les couleurs des lignes");
check(plain === null && kept === null && back, "jaune uni gardé après rechargement, puis retour aux lignes", JSON.stringify([plain, kept, back]));
check(file === null, "un fichier personnel remplace les lignes", String(file));
clean(l, "fond Lignes");

// ---------- Une création s'ouvre en fenêtres, le thème change sans recharger ----------
const OPEN = `window.marker=1;document.querySelector('.mv-card a').click();1`;
const SEEN = `(()=>{const f=document.querySelector('.dk-creation');document.querySelector('.dk-theme').click();return [window.marker===1,!!f&&f.style.clipPath.split('M').length-1,document.body.dataset.theme,f===document.querySelector('.dk-creation')]})()`;
const w = drive(join(ROOT, "docs/index.html"), [wait, ["eval", OPEN], ["until", "document.querySelector('.dk-creation[data-ready]')?.style.clipPath.split('M').length === 4", 30000], ["eval", SEEN]], ["--width", "1440", "--height", "900"]);
check(JSON.stringify(w.evals.at(-1)) === '[true,3,"dark",true]', "création en trois fenêtres, thème changé sans recharger", JSON.stringify(w.evals.at(-1)));
clean(w, "fenêtres");

// ---------- Barre des tâches : réduire, restaurer, agrandir ----------
const TASKS = `[...document.querySelectorAll('.xp-tasks button')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))`;
const W = `(() => { const w = document.querySelector('#w-creations'); const d = document.querySelector('.dk'); return JSON.stringify({ shown: getComputedStyle(w).display !== 'none', min: w.hasAttribute('data-min'), full: w.offsetWidth === d.clientWidth && w.offsetHeight === d.clientHeight }); })()`;
const bar = drive(join(ROOT, "docs/index.html"), [
  wait, ["click", ".dk-icon[data-open=creations]"], wait, ["eval", TASKS],
  ["click", "#w-creations .dk-min"], ["eval", W], ["eval", TASKS],
  ["eval", `[...document.querySelectorAll('.xp-tasks button')].find((b) => b.textContent === 'Mes créations').click(), 1`], ["eval", W],
  ["click", "#w-creations .dk-max"], ["eval", W],
  ["click", "#w-creations .dk-max"], ["eval", W],
]);
const [t0, w1, t1, , w2, w3, w4] = bar.evals.map((x) => (typeof x === "string" ? JSON.parse(x) : x));
check(JSON.stringify(t0) === '["Bienvenue","Mes créations*"]', "barre des tâches : une touche par fenêtre ouverte", JSON.stringify(t0));
check(w1?.min && !w1.shown && t1?.includes("Mes créations"), "réduire cache la fenêtre mais garde sa touche", JSON.stringify([w1, t1]));
check(w2?.shown && !w2.min, "la touche restaure la fenêtre", JSON.stringify(w2));
check(w3?.full && !w4?.full, "agrandir remplit le bureau, restaurer rend la taille", JSON.stringify([w3, w4]));
clean(bar, "barre des tâches");

// ---------- Fenêtres d'une création : touches dans la barre, réduire, agrandir, pas de texte de survol ----------
const FR = `document.querySelector('iframe.dk-creation').contentDocument`;
const crea = drive(join(ROOT, "docs/dark.html"), [
  wait, ["click", ".dk-icon[data-open=creations]"], wait, ["eval", `document.querySelector('.mv-card a').click(), 1`], ["until", "document.querySelector('.dk-creation[data-ready]')?.style.clipPath.split('M').length === 4", 30000],
  ["eval", `(() => { const d = ${FR}; d.querySelector('.fr-legend .fr-min').click(); d.querySelector('.fr-anatomy .fr-max').click(); const a = d.querySelector('.fr-anatomy'); const svg = a.querySelector('.sb-stage svg').getBoundingClientRect(); return JSON.stringify({ tasks: [...document.querySelectorAll('.xp-tasks button')].map((b) => b.textContent).slice(2), legendMin: d.querySelector('.fr-legend').hasAttribute('data-min'), full: a.offsetWidth === d.documentElement.clientWidth, partText: getComputedStyle(a.querySelector('.sb-part')).display, svgFills: svg.width >= a.clientWidth - 4 }); })()`],
  ["eval", `[...document.querySelectorAll('.xp-tasks button')].find((b) => b.textContent === 'Légende').click(), 1`], ["eval", `${FR}.querySelector('.fr-legend').hasAttribute('data-min')`],
]);
const [, c1, , c2] = crea.evals.map((x) => (typeof x === "string" && x.startsWith("{") ? JSON.parse(x) : x));
check(c1?.tasks?.length === 3 && c1.legendMin, "création : une touche par fenêtre, Légende réduite", JSON.stringify(c1?.tasks));
check(c1?.full && c1.svgFills, "anatomie agrandie : le dessin remplit toute la fenêtre", JSON.stringify([c1?.full, c1?.svgFills]));
check(c1?.partText === "none", "anatomie : plus de texte « survolez une pièce »", c1?.partText);
check(c2 === false, "la touche restaure la Légende", String(c2));
clean(crea, "fenêtres de création");

// ---------- Échecs : cadre chargé à l'ouverture, gardé en vie, thème changé sans recharger ----------
const CH = `(() => document.querySelector('#w-echecs iframe'))()`;
const chess = drive(join(ROOT, "docs/index.html"), [wait, ["eval", `!${CH}.getAttribute('src')`], ["click", ".dk-icon[data-open=echecs]"], wait, ["eval", `window.f=${CH};${CH}.getAttribute('src')`], ["click", "#w-echecs .dk-close"], ["click", ".dk-icon[data-open=echecs]"], ["click", ".dk-theme"], wait, ["eval", `[window.f===${CH},${CH}.getAttribute('src'),document.body.dataset.theme]`]]);
check(chess.evals[0] === true, "échecs : le cadre n'a pas de src avant l'ouverture");
check(/^echecs\/index\.html$/.test(chess.evals[1] ?? ""), "échecs : la page se charge à l'ouverture", chess.evals[1]);
check(JSON.stringify(chess.evals[2]) === '[true,"echecs/index.html","dark"]', "échecs : fermer puis rouvrir et changer de thème ne recharge pas le cadre", JSON.stringify(chess.evals[2]));

// ---------- Création « en préparation » : bureau construit dans un dossier temporaire ----------
const prep = { slug: "test-auto", titre: "Auto d'essai 2030", annee: 2030, moteur: "à compléter", statut: "en préparation", resume_fr: "Figure en préparation." };
buildGallery({ root: dir, creations: [...creations, prep], theme: "light" });
const tp = drive(join(dir, "docs/index.html"), [["eval", `(()=>{const c=document.querySelector('.mv-card[data-statut=prep]');return {text:c.textContent,links:c.querySelectorAll('a').length}})()`]]);
check(/En préparation/.test(tp.evals[0]?.text) && tp.evals[0].links === 0, "création en préparation : sans lien", tp.evals[0]?.text);

// ---------- Barre de navigation : galerie et pages des véhicules, même thème ----------
const NAV = `(()=>{const n=document.querySelector('nav.nv');const d=document.documentElement;return {label:n&&n.getAttribute('aria-label'),links:[...document.querySelectorAll('.nv a')].map(a=>[a.getAttribute('href'),a.getAttribute('aria-label')||a.textContent]),theme:(document.querySelector('.nv a.nv-theme')||{getAttribute:()=>null}).getAttribute('href'),anchors:[...document.querySelectorAll('.nv a[href^="#"]')].map(a=>!!document.querySelector(a.getAttribute('href'))),old:document.querySelectorAll('.sb-theme,.mv-theme').length,sw:d.scrollWidth,cw:d.clientWidth}})()`;
const navOf = (page, extra) => drive(join(ROOT, page), [["eval", NAV]], extra).evals[0] ?? {};
for (const [page, theme, gallery, other, label] of [
  ["docs/impreza-2013/index.html", "Passer au thème sombre", "../index.html", "dark.html", "page claire"],
  ["docs/impreza-2013/dark.html", "Passer au thème clair", "../dark.html", "index.html", "page sombre"],
]) {
  const n = navOf(page);
  const want = [[gallery, "Le Bureau"], [`${gallery}#creations`, "Mes créations"], ["#anatomie", "Anatomie"], [other, theme]];
  check(n.label === "Principale" && JSON.stringify(n.links) === JSON.stringify(want), `${label} : barre avec retour à la galerie du même thème`, JSON.stringify(n.links));
  check(n.theme === other && n.old === 0, `${label} : a.nv-theme vers l'autre thème, anciens liens retirés`, `${n.theme} · ${n.old}`);
  check(n.anchors?.length === 1 && n.anchors.every(Boolean), `${label} : les ancres existent`, JSON.stringify(n.anchors));
  const p = navOf(page, PHONE);
  check(p.label && p.sw <= p.cw, `${label}, 390 px : pas de défilement horizontal`, `${p.sw}/${p.cw}`);
}
rmSync(dir, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : "PASS");
process.exit(failures ? 1 : 0);
