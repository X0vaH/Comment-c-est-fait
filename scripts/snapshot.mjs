// node scripts/snapshot.mjs <page.html> > out.json
// Liste, dans l'ordre du document, les éléments dessinés (<g class="it">) : [{ name, piece }].
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/snapshot.mjs <page.html>");
  process.exit(1);
}
const html = readFileSync(file, "utf8");
const items = [];
for (const m of html.matchAll(/<g class="it"([^>]*)>/g)) {
  const attr = (key) => m[1].match(new RegExp(`\\s${key}="([^"]*)"`))?.[1];
  items.push({ name: attr("data-n"), piece: attr("data-p") });
}
console.log(JSON.stringify(items, null, 1));
