// Champ NIV de la galerie, sans réseau : fetch est remplacé, le NIV est fictif et calculé ici (jamais écrit).
// node scripts/test-niv.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDigit } from "../services/vin.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "test-niv-"));
const fixture = JSON.parse(readFileSync(join(ROOT, "services/fixtures/vpic-JF1GJAA6_DH.json"), "utf8"));
const SERIAL = "987123"; // fictif, et distinct de tout texte de la page
const draft = `JF1GJAA60DH${SERIAL}`;
const vin = draft.slice(0, 8) + checkDigit(draft) + draft.slice(9);

writeFileSync(join(dir, "stub.js"), `window.__calls=[];window.__down=false;window.fetch=async(u)=>{window.__calls.push(String(u));if(window.__down)throw new Error("hors ligne");
const s=String(u);const body=s.includes("DecodeVinValues")?${JSON.stringify(fixture)}:s.includes("recallsByVehicle")?{results:[{NHTSACampaignNumber:"19V149000",Component:"BRAKE LIGHTS",Summary:"<b>x</b>"}]}:s.includes("/menu/make")?{menuItem:{text:"Subaru",value:"Subaru"}}:s.includes("/menu/model")?{menuItem:[{value:"Impreza AWD"},{value:"Impreza Wagon AWD"},{value:"Forester AWD"}]}:s.includes("/menu/options")?{menuItem:[{text:"Auto (variable gear ratios), 4 cyl, 2.0 L",value:"32532"},{text:"Man 5-spd, 4 cyl, 2.0 L",value:"32585"}]}:{city08:"27",highway08:"35",comb08:"30"};
return {ok:true,json:async()=>body}};`);

function drive(actions, extra = []) {
  writeFileSync(join(dir, "a.json"), JSON.stringify(actions));
  const run = spawnSync(process.execPath, [join(ROOT, "scripts/drive.mjs"), join(ROOT, "docs/index.html"), "--actions", join(dir, "a.json"), "--preload", join(dir, "stub.js"), ...extra], { encoding: "utf8", timeout: 180000 });
  const out = (run.stdout ?? "") + (run.stderr ?? "");
  return { out, evals: out.split(/\r?\n/).filter((l) => l.startsWith("eval: ")).map((l) => JSON.parse(l.slice(6))) };
}
let failures = 0;
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
};

const STATE = `(()=>({value:document.querySelector('.niv-input').value,status:document.querySelector('.niv-status').textContent,text:document.querySelector('.niv-result').textContent,html:document.documentElement.outerHTML,url:location.href,stored:JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+document.cookie,calls:window.__calls,pdf:!!document.querySelector('.niv-pdf'),go:(document.querySelector('.niv-go')||{getAttribute:()=>null}).getAttribute('href'),injected:document.querySelectorAll('.niv-result b').length,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}))()`;
const submit = (value) => [["eval", `document.querySelector('.niv-input').value=${JSON.stringify(value)};document.querySelector('.niv-form').requestSubmit();1`], ["wait", 600], ["eval", STATE]];

const main = drive([["eval", STATE], ...submit("ABC"), ...submit(vin), ["eval", "window.__down=true"], ...submit(vin)]);
const [empty = {}, , bad = {}, , ok = {}, , , down = {}] = main.evals;
check(empty.text === "" && empty.calls?.length === 0, "au chargement : tableau vide, aucun appel", main.out.slice(0, 400));
check(/17 caractères/.test(bad.status) && bad.calls?.length === 0, "NIV invalide : message, rien n'est envoyé", bad.status);
check(ok.value === "", "le champ est vidé après l'envoi");
check(ok.calls?.every((u) => !u.includes(vin) && !u.includes(SERIAL)) && ok.calls[0]?.includes("JF1GJAA6*DH"), "seul le motif part, jamais le numéro de série", ok.calls?.[0]);
check(![ok.html, ok.url, ok.stored].some((s) => s?.includes(vin) || s?.includes(SERIAL) || s?.includes("JF1GJAA6*DH<")), "ni le NIV ni le numéro de série dans la page, l'adresse ou le stockage");
check(/Impreza/.test(ok.text) && /Base/.test(ok.text) && /indisponible/.test(ok.text), "identité affichée, champ absent « indisponible »");
check(/19V149000/.test(ok.text) && ok.injected === 0, "rappels affichés comme texte");
check(/8,7 L\/100 km/.test(ok.text) && !/Plusieurs versions/.test(ok.text), "consommation de la bonne version (CVT, berline)");
check(ok.pdf && !down.pdf && !empty.pdf, "bouton « Exporter en PDF » seulement avec un résultat");
check(ok.go === "impreza-2013/index.html", "lien vers l'anatomie", ok.go);
check(/ne répond pas/.test(down.status) && down.text === "", "NHTSA injoignable : message, ancien résultat effacé", down.status);

const phone = drive(submit(vin), ["--width", "390", "--height", "844"]);
const [, p = {}] = phone.evals;
check(p.sw <= p.cw, "390 px : pas de défilement horizontal", `${p.sw}/${p.cw}`);

rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nPASS");
process.exit(failures ? 1 : 0);
