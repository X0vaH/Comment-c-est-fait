// Lance une commande pour chaque création isométrique « publié » de creations/creations.json ; {slug} est remplacé dans les arguments.
// node scripts/each-creation.mjs node scripts/lines.mjs docs/{slug}/index.html
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
  console.log("node scripts/each-creation.mjs <commande> [arguments avec {slug}]");
  process.exit(1);
}
const creations = JSON.parse(readFileSync(new URL("../creations/creations.json", import.meta.url), "utf8")).filter((v) => v.statut === "publié");
for (const { slug } of creations) {
  const model = await import(new URL(`../creations/${slug}/model.mjs`, import.meta.url));
  if (model.PANELS) continue; // planches : pas de géométrie à auditer
  const argv = args.map((a) => a.replaceAll("{slug}", slug));
  console.log(`· ${slug} : ${[cmd, ...argv].join(" ")}`);
  const run = spawnSync(cmd === "node" ? process.execPath : cmd, argv, { stdio: "inherit" });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
