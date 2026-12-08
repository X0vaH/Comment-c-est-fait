// Saisie du NIV : demandée au clavier ou lue sur l'entrée standard, pour qu'il n'aille ni dans
// l'historique du terminal ni dans les journaux de npm.
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

export async function readVin() {
  if (!process.stdin.isTTY) return readFileSync(0, "utf8").trim();
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try {
    return (await rl.question("NIV (17 caractères, non conservé) : ")).trim();
  } finally {
    rl.close();
  }
}
