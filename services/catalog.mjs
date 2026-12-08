// Lecture publique en base, aux noms du contrat (contracts/README.md).
const source = (s) => s && { title: s.title, publisher: s.publisher, url: s.url, type: s.type, consulted_on: s.consultedOn };

export async function getConfiguration(prisma, id) {
  const found = await prisma.configuration.findUnique({
    where: { id },
    include: {
      specs: { where: { supersededAt: null }, include: { source: true }, orderBy: { key: "asc" } },
      recalls: { include: { source: true }, orderBy: { date: "asc" } },
    },
  });
  if (!found) return null;
  const { specs, recalls, displacementL, ...configuration } = found;
  return {
    configuration: { ...configuration, displacement_l: displacementL },
    specs: specs.map((s) => ({
      key: s.key, value: s.value, unit: s.unit, applies_to: s.appliesTo, source_id: s.sourceId,
      page: s.page, verified_on: s.verifiedOn, confidence: s.confidence, source: source(s.source),
    })),
    recalls: recalls.map((r) => ({
      number: r.number, date: r.date, system: r.system, fr: r.fr,
      source_id: r.sourceId, verified_on: r.verifiedOn, source: source(r.source),
    })),
  };
}
