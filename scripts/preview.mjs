// Aperçus de la galerie : capture la figure de chaque véhicule « publié » (Chrome sans tête, scripts/drive.mjs),
// docs/<slug>/preview.png (clair) et docs/<slug>/preview-dark.png (sombre), puis docs/apercu.png. À lancer après npm run build : npm run preview
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const creations = JSON.parse(readFileSync(join(ROOT, "creations/creations.json"), "utf8")).filter((v) => v.statut === "publié");
let failed = 0;
for (const { slug } of creations) {
  for (const [page, out] of [["index.html", "preview.png"], ["dark.html", "preview-dark.png"]]) {
    const file = join(ROOT, "docs", slug, page);
    if (!existsSync(file)) {
      console.log(`${file} absent : npm run build d'abord`);
      failed++;
      continue;
    }
    // Figure au repos (mouvement réduit), sans les boutons de zoom ni le cadre
    const actions = [
      ["eval", `document.querySelector('.sb-zoom')?.style.setProperty('display','none')`],
      ["scroll", ".sb-stage"],
      ["wait", 300],
      ["shot", join(ROOT, "docs", slug, out), ".sb-stage", 1],
    ];
    const run = spawnSync(process.execPath, [join(ROOT, "scripts/drive.mjs"), file, JSON.stringify(actions), "--reduced", "--width", "1440", "--height", "1000"], { stdio: "inherit" });
    if (run.status !== 0) failed++;
  }
}
// Image des liens partagés (src/share.mjs) : le bureau, avec « Mes créations » ouverte.
const desk = [["wait", 500], ["click", ".dk-icon[data-open=creations]"], ["wait", 800], ["shot", join(ROOT, "docs/apercu.png"), "body", 1]];
if (spawnSync(process.execPath, [join(ROOT, "scripts/drive.mjs"), join(ROOT, "docs/index.html"), JSON.stringify(desk), "--width", "1200", "--height", "634"], { stdio: "inherit" }).status !== 0) failed++;
process.exit(failed ? 1 : 0);
