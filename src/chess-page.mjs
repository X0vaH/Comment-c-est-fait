// App Échecs : docs/echecs/index.html (clair) et dark.html (sombre), affichée dans une fenêtre du bureau (src/gallery.mjs).
// Les bibliothèques (vendor/echecs/) et le code de la page (src/echecs/) sont copiés à côté, tels quels.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export function buildChess({ root, theme }) {
  const out = join(root, "docs/echecs");
  mkdirSync(out, { recursive: true });
  for (const from of ["vendor/echecs", "src/echecs"]) {
    for (const file of readdirSync(join(root, from))) if (/\.(js|css|wasm|txt|md)$/.test(file)) copyFileSync(join(root, from, file), join(out, file));
  }
  const name = theme === "light" ? "index.html" : "dark.html";
  const html = `<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Échecs</title><link rel="stylesheet" href="chess.css"></head><body data-theme="${theme}"><main class="ch"><h1>Échecs</h1><div id="ch-app"></div></main><script>if(location.protocol==="file:")document.getElementById("ch-app").textContent="Les échecs ne fonctionnent pas depuis un fichier ouvert directement. Ouvre le site (en ligne) ou lance « npm run serve » puis http://localhost:8080."</script><script type="module" src="main.js"></script></body></html>`;
  writeFileSync(join(out, name), html);
  return `docs/echecs/${name}`;
}
