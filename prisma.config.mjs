// Prisma 7 ne lit plus .env tout seul. Une variable déjà définie l'emporte sur .env.
import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

if (!process.env.DATABASE_URL && existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node prisma/seed.mjs" },
  datasource: { url: process.env.DATABASE_URL },
});
