// App Échecs : pilote docs/echecs/ dans Chrome sans tête, servi en HTTP (un Worker ne démarre pas depuis un fichier).
// node scripts/test-echecs.mjs
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCS = join(HERE, "../docs");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".png": "image/png" };
let blockEngine = false;
const server = createServer((req, res) => {
  try {
    if (blockEngine && /stockfish/.test(req.url)) return res.writeHead(404).end();
    const path = new URL(req.url, "http://x").pathname.replace(/\.\./g, "");
    const body = readFileSync(join(DOCS, path.endsWith("/") ? `${path}index.html` : path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}`;
const dir = mkdtempSync(join(tmpdir(), "test-echecs-"));

// Asynchrone : le serveur de ce processus doit répondre pendant que Chrome charge la page.
function drive(page, actions, extra = []) {
  const file = join(dir, `a${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(file, JSON.stringify(actions));
  return new Promise((done) => {
    const child = spawn(process.execPath, [join(HERE, "drive.mjs"), `${BASE}/${page}`, "--actions", file, ...extra]);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => child.kill(), 180000);
    child.on("close", (code) => {
      clearTimeout(timer);
      const evals = out.split(/\r?\n/).filter((l) => l.startsWith("eval: ")).map((l) => JSON.parse(l.slice(6)));
      done({ out, evals, code });
    });
  });
}
let failures = 0;
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
};
const clean = (r, label) => check(/console: clean/.test(r.out), `${label} : console propre`, r.out.split(/[\r\n]+/).filter((l) => /console|exception/.test(l)).join(" "));
const PHONE = ["--width", "390", "--height", "844"];
const wait = (ms) => ["wait", ms];

// ---------- Page ----------
const first = await drive("echecs/index.html", [wait(500), ["eval", `JSON.stringify([document.querySelector("h1")?.textContent, document.body.dataset.ready, document.documentElement.lang])`]]);
check(first.evals[0] === JSON.stringify(["Échecs", "oui", "fr-CA"]), "page des échecs : titre, bibliothèque de règles chargée, langue", first.evals[0]);
clean(first, "page des échecs");
const dark = await drive("echecs/dark.html", [wait(300), ["eval", "document.body.dataset.theme"]]);
check(dark.evals[0] === "dark", "page sombre", dark.evals[0]);

// ---------- Moteur ----------
const MOVE = "^[a-h][1-8][a-h][1-8][qrbn]?$";
const LEVEL = "{ options: { UCI_LimitStrength: true, UCI_Elo: 1500 } }";
const engine = await drive("echecs/index.html", [wait(300), ["eval", `(async () => {
  const { engine } = globalThis.echecs;
  await engine.ready;
  engine.setLevel(${LEVEL});
  const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const first = await engine.bestMove(start, "depth 2");
  const slow = engine.bestMove(start, "movetime 5000");
  engine.cancel();
  const cancelled = await slow;
  const t0 = performance.now();
  const next = await engine.bestMove(start, "depth 2");
  return JSON.stringify({ first, cancelled, next, quick: performance.now() - t0 < 3000 });
})()`]]);
const e = JSON.parse(engine.evals[0] ?? "{}");
check(new RegExp(MOVE).test(e.first), "le moteur joue un coup légal au format UCI", e.first);
check(e.cancelled === null, "recherche annulée : null", String(e.cancelled));
check(new RegExp(MOVE).test(e.next) && e.quick, "après une annulation, la recherche suivante répond vite avec son propre coup", JSON.stringify(e));

blockEngine = true;
const broken = await drive("echecs/index.html", [wait(1500), ["eval", `document.getElementById("ch-app").textContent`]]);
blockEngine = false;
check(/^Le moteur n'a pas pu démarrer/.test(broken.evals[0] ?? ""), "moteur introuvable : message clair", broken.evals[0]);

server.close();
rmSync(dir, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : "PASS");
process.exit(failures ? 1 : 0);
