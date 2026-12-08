// Cache des décodages. Interface : get(motif) -> { raw, fetchedAt } | null ; set(motif, entrée).
// Remplaçable par une implémentation Prisma (table vin_patterns).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export function fileCache(dir = fileURLToPath(new URL("../.cache/vin/", import.meta.url))) {
  const path = (pattern) => join(dir, `${pattern.replace("*", "_")}.json`); // '*' interdit sous Windows
  return {
    async get(pattern) {
      try {
        return JSON.parse(await readFile(path(pattern), "utf8"));
      } catch (e) {
        if (e.code === "ENOENT" || e instanceof SyntaxError) return null;
        throw e;
      }
    },
    async set(pattern, entry) {
      await mkdir(dir, { recursive: true });
      await writeFile(path(pattern), JSON.stringify(entry, null, 2));
    },
  };
}
