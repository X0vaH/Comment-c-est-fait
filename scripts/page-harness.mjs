// Sert docs/ en HTTP (modules et Workers ne démarrent pas depuis un fichier) et pilote une page dans Chrome sans tête (drive.mjs).
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCS = join(HERE, "../docs");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".png": "image/png", ".mp3": "audio/mpeg" };
export const serverState = { block: null }; // block : adresses à refuser (expression régulière)
const server = createServer((req, res) => {
  try {
    if (serverState.block?.test(req.url)) return res.writeHead(404).end();
    const path = new URL(req.url, "http://x").pathname.replace(/\.\./g, "");
    const body = readFileSync(join(DOCS, path.endsWith("/") ? `${path}index.html` : path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}`;
const dir = mkdtempSync(join(tmpdir(), "test-page-"));

// Asynchrone : le serveur de ce processus doit répondre pendant que Chrome charge la page.
export function drive(page, actions, extra = []) {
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
export const check = (ok, label, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
};
export const clean = (r, label) => check(/console: clean/.test(r.out), `${label} : console propre`, r.out.split(/[\r\n]+/).filter((l) => /console|exception/.test(l)).join(" "));
// À la fin du test : ménage, bilan et code de sortie.
export function close() {
  server.close();
  rmSync(dir, { recursive: true, force: true });
  console.log(failures ? `${failures} échec(s)` : "PASS");
  process.exit(failures ? 1 : 0);
}
