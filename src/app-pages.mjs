// Applis qui ont leur propre page (app.page) : docs/<id>/index.html (clair) et dark.html (sombre), affichées dans une fenêtre du bureau.
// Le code de l'appli (src/apps/<id>/), ses bibliothèques (vendor/<id>/) et le code commun (src/apps/_commun/) sont copiés tels quels.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { APPS } from "./apps.mjs";
import { withCsp } from "./csp.mjs";
import { shareTags } from "./share.mjs";

function copy(from, to) {
  mkdirSync(to, { recursive: true });
  for (const file of readdirSync(from)) if (/\.(js|css|wasm|mp3|txt|md|webp)$/.test(file) && file !== "desk.js") copyFileSync(join(from, file), join(to, file));
}

export function buildAppPages({ root, theme }) {
  copy(join(root, "src/apps/_commun"), join(root, "docs/_commun"));
  // Images d'une appli : src/apps/<id>/images/ → docs/<id>/
  for (const { id } of APPS) if (existsSync(join(root, "src/apps", id, "images"))) copy(join(root, "src/apps", id, "images"), join(root, "docs", id));
  return APPS.filter((app) => app.page).map(({ id, name, page }) => {
    const out = join(root, "docs", id);
    for (const from of [join(root, "vendor", id), join(root, "src/apps", id)]) if (existsSync(from)) copy(from, out);
    const file = theme === "light" ? "index.html" : "dark.html";
    const share = shareTags({ title: name, description: page.description, path: `${id}/`, image: "apercu.png" });
    const html = `<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title>${share}<link rel="stylesheet" href="../_commun/app.css"><link rel="stylesheet" href="${page.css}"></head><body data-theme="${theme}"><main class="${page.className}"><h1>${name}</h1><div id="${page.root}"></div></main><script>if(location.protocol==="file:")document.getElementById("${page.root}").textContent="Cette appli ne fonctionne pas depuis un fichier ouvert directement. Ouvre le site (en ligne) ou lance « npm run serve » puis http://localhost:8080."</script><script type="module" src="main.js"></script></body></html>`;
    writeFileSync(join(out, file), withCsp(html, { files: true, connect: page.connect }));
    return `docs/${id}/${file}`;
  });
}
