// Serveur local : docs/ et les fonctions de api/. npm run dev (port 3000, variables lues dans .env si absentes).
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DOCS = join(ROOT, "docs");
if (existsSync(join(ROOT, ".env"))) process.loadEnvFile(join(ROOT, ".env")); // ne remplace pas une variable déjà définie
const PORT = Number(process.env.PORT) || 3000;
process.env.BETTER_AUTH_URL ||= `http://localhost:${PORT}`;
const TYPES = { ".html": "text/html; charset=utf-8", ".png": "image/png", ".md": "text/plain; charset=utf-8" };

async function api(req, url) {
  const name = url.pathname.split("/")[2];
  if (!["auth", "specs", "vehicles", "vin"].includes(name)) return new Response("{}", { status: 404 });
  const { default: fn } = await import(`../api/${name}.mjs`);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    if ((size += chunk.length) > 10000) return new Response("{}", { status: 413 });
    chunks.push(chunk);
  }
  const headers = new Headers(Object.entries(req.headers).flatMap(([k, v]) => (k.startsWith(":") ? [] : [[k, String(v)]])));
  // L'adresse du client vient de la connexion, jamais d'un en-tête envoyé par lui.
  headers.set("x-forwarded-for", req.socket.remoteAddress);
  return fn.fetch(new Request(url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname.startsWith("/api/")) {
      const out = await api(req, url);
      const headers = Object.fromEntries([...out.headers].filter(([k]) => k !== "set-cookie"));
      if (out.headers.getSetCookie().length) headers["set-cookie"] = out.headers.getSetCookie();
      res.writeHead(out.status, headers);
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    let file = resolve(DOCS, "." + decodeURIComponent(url.pathname));
    if (file !== DOCS && !file.startsWith(DOCS + sep)) throw new Error("hors de docs/");
    if (url.pathname.endsWith("/")) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Introuvable");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}`));
