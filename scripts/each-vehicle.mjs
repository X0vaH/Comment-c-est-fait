// Lance une commande pour chaque véhicule « publié » de creations/creations.json ; {slug} est remplacé dans les arguments.
// node scripts/each-vehicle.mjs node scripts/lines.mjs docs/{slug}/index.html
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
  console.log("node scripts/each-vehicle.mjs <commande> [arguments avec {slug}]");
  process.exit(1);
}
const vehicles = JSON.parse(readFileSync(new URL("../creations/creations.json", import.meta.url), "utf8")).filter((v) => v.statut === "publié" && (v.type ?? "vehicule") === "vehicule");
for (const { slug } of vehicles) {
  const argv = args.map((a) => a.replaceAll("{slug}", slug));
  console.log(`· ${slug} : ${[cmd, ...argv].join(" ")}`);
  const run = spawnSync(cmd === "node" ? process.execPath : cmd, argv, { stdio: "inherit" });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
