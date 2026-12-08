// Better Auth : e-mail et mot de passe, sessions en base.
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "./db.mjs";

function createAuth() {
  const { BETTER_AUTH_SECRET: secret, BETTER_AUTH_URL: baseURL } = process.env;
  if (!secret || secret.length < 32 || !baseURL) throw new Error("BETTER_AUTH_SECRET (32 caractères) et BETTER_AUTH_URL obligatoires.");
  return betterAuth({
    secret,
    baseURL,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    emailAndPassword: { enabled: true },
    rateLimit: { enabled: true, storage: "database" },
    // Explicite : Better Auth désactive ces contrôles quand NODE_ENV=test.
    advanced: { disableCSRFCheck: false, disableOriginCheck: false },
    telemetry: { enabled: false },
    // Ni arguments ni objets d'erreur dans les journaux (ils peuvent contenir des données personnelles).
    logger: { level: "error", log: (level, message) => console.error(`auth ${level}: ${message}`) },
    onAPIError: { onError: (e) => console.error(`auth: ${e?.name ?? "erreur"} ${e?.status ?? ""}`) },
  });
}

let shared;
export const auth = () => (shared ??= createAuth());
