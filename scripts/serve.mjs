// Serveur local du site (docs/) : les échecs ont besoin de http, pas de file://. npm run serve, puis http://localhost:8080
import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = join(dirname(fileURLToPath(import.meta.url)), "..", "docs");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const port = Number(process.argv[2]) || 8080;

createServer((req, res) => {
  try {
    // Une adresse mal écrite (« /%zz ») lève une erreur : elle donne 404 comme un fichier absent.
    let file = join(DOCS, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(DOCS)) return res.writeHead(403).end();
    if (statSync(file).isDirectory()) file = join(file, "index.html");
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Introuvable");
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
