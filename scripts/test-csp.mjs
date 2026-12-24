// Règle de sécurité (src/csp.mjs) : chaque page fonctionne sans rien enfreindre, et refuse un script ou un site non prévu.
// node scripts/test-csp.mjs
import { readdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { check, close, drive } from "./page-harness.mjs";

const DOCS = fileURLToPath(new URL("../docs/", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "test-csp-"));
const preload = join(dir, "watch.js");
writeFileSync(preload, `window.__csp=[];document.addEventListener("securitypolicyviolation",(e)=>window.__csp.push(e.effectiveDirective+" "+e.blockedURI));`);

const ATTACK = `(async()=>{const s=document.createElement("script");s.textContent="window.__hacked=1";document.body.append(s);const d=document.createElement("div");d.innerHTML='<img src="x" onerror="window.__hacked=1">';document.body.append(d);let sent=true;try{await fetch("https://example.com/")}catch{sent=false}await new Promise((r)=>setTimeout(r,300));return [window.__hacked??0,sent,window.__csp.map((v)=>v.split(" ")[0]).sort().join()]})()`;
const EXPECTED = JSON.stringify([0, false, "connect-src,script-src-attr,script-src-elem"]);

const pages = readdirSync(DOCS, { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".html")).sort();
async function test(page) {
  const { evals, out } = await drive(page, [["wait", 1500], ["eval", "window.__csp"], ["eval", ATTACK]], ["--preload", preload]);
  check(JSON.stringify(evals[0]) === "[]", `${page} : rien de bloqué`, evals[0] ? evals[0].join(" ; ") : out.slice(0, 300));
  check(JSON.stringify(evals[1]) === EXPECTED, `${page} : script injecté et site inconnu refusés`, JSON.stringify(evals[1]));
}
// Trois pages à la fois : plus rapide, sans surcharger l'exécuteur.
const queue = [...pages];
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await test(queue.shift()); }));

// Les échecs : le moteur (WebAssembly dans un Worker) et les sons passent sous la règle.
const chess = await drive("echecs/index.html", [["wait", 1500], ["eval", `(async()=>{const { createEngine } = await import("./engine.js");const e=createEngine("stockfish-19-lite-single.js");await e.ready;const m=await e.bestMove("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","depth 3");const s=await fetch("son-debut.mp3");return [/^[a-h][1-8]/.test(m),s.ok,window.__csp.length]})()`]], ["--preload", preload]);
check(JSON.stringify(chess.evals[0]) === "[true,true,0]", "échecs : moteur et sons permis", JSON.stringify(chess.evals[0]) ?? chess.out.slice(0, 300));
rmSync(dir, { recursive: true, force: true });
close();
