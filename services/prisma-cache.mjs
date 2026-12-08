// Même interface que fileCache (services/cache.mjs), sur la table VinPattern.
export const prismaCache = (prisma) => ({
  async get(pattern) {
    const row = await prisma.vinPattern.findUnique({ where: { pattern } });
    return row && { raw: row.raw, fetchedAt: row.fetchedAt.getTime() };
  },
  async set(pattern, { raw, fetchedAt }) {
    const data = { raw, fetchedAt: new Date(fetchedAt) };
    await prisma.vinPattern.upsert({ where: { pattern }, create: { pattern, ...data }, update: data });
  },
});
