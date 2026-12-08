// Charge data/ dans la base. Idempotent. Usage : npx prisma db seed
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { Prisma } from "@prisma/client";
import { createPrisma } from "../services/db.mjs";
import { getRecalls, getSpecs, loadConfigurations, loadSources } from "../services/specs.mjs";

export function readData() {
  const configurations = loadConfigurations();
  const own = (list) => list.map(({ source, ...item }) => item);
  return {
    sources: loadSources(),
    configurations,
    specs: Object.fromEntries(configurations.map((c) => [c.id, own(getSpecs(c.id))])),
    recalls: Object.fromEntries(configurations.map((c) => [c.id, own(getRecalls(c.id))])),
  };
}

const upsert = (table, where, data) => table.upsert({ where, create: data, update: data });
const FIELDS = ["value", "unit", "appliesTo", "sourceId", "page", "verifiedOn", "confidence"];

export async function seed(prisma, data = readData()) {
  await prisma.$transaction(
    async (tx) => {
      for (const [id, s] of Object.entries(data.sources)) {
        await upsert(tx.source, { id }, { id, title: s.title, publisher: s.publisher, url: s.url, type: s.type, consultedOn: s.consulted_on });
      }
      for (const { displacement_l, ...c } of data.configurations) {
        await upsert(tx.configuration, { id: c.id }, { ...c, displacementL: displacement_l });
        await seedSpecs(tx, c.id, data.specs[c.id]);
        await tx.recall.deleteMany({ where: { configurationId: c.id, number: { notIn: data.recalls[c.id].map((r) => r.number) } } });
        for (const r of data.recalls[c.id]) {
          const row = { configurationId: c.id, number: r.number, date: r.date, system: r.system, fr: r.fr, sourceId: r.source_id, verifiedOn: r.verified_on };
          await upsert(tx.recall, { configurationId_number: { configurationId: c.id, number: r.number } }, row);
        }
      }
    },
    { timeout: 60000 },
  );
}

async function seedSpecs(tx, configurationId, specs) {
  const current = new Map((await tx.spec.findMany({ where: { configurationId, supersededAt: null } })).map((r) => [r.key, r]));
  const retire = (row) => tx.spec.update({ where: { id: row.id }, data: { supersededAt: new Date() } });
  for (const s of specs) {
    const next = {
      value: s.value, unit: s.unit, appliesTo: s.applies_to, sourceId: s.source_id,
      page: s.page, verifiedOn: s.verified_on, confidence: s.confidence,
    };
    const old = current.get(s.key);
    current.delete(s.key);
    if (old && FIELDS.every((f) => isDeepStrictEqual(old[f], next[f]))) continue;
    if (old) await retire(old);
    await tx.spec.create({
      data: { ...next, configurationId, key: s.key, value: next.value ?? Prisma.DbNull, page: next.page ?? Prisma.DbNull },
    });
  }
  for (const gone of current.values()) await retire(gone); // clé retirée de data/
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const prisma = createPrisma();
  try {
    await seed(prisma);
    console.log("Données chargées.");
  } finally {
    await prisma.$disconnect();
  }
}
