// Client Prisma. L'adresse de la base n'est jamais affichée.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export function createPrisma(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL manquante.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url, max: 5 }) });
}

let shared;
export const db = () => (shared ??= createPrisma());
