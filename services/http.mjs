// Aides communes des fonctions de api/. Aucune réponse ni journal ne reprend une erreur interne.
import { auth } from "./auth.mjs";
import { InputError } from "./vehicles.mjs";

export const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

// handler({ GET, POST, ... }) -> fetch(request)
export const handler = (methods) => async (request) => {
  const run = Object.hasOwn(methods, request.method) && methods[request.method];
  if (!run) return json({ error: "Méthode non permise." }, 405, { Allow: Object.keys(methods).join(", ") });
  try {
    return await run(request);
  } catch (e) {
    if (e instanceof InputError) return json({ error: e.message }, e.status);
    console.error(`api: ${e?.name ?? "Error"} ${e?.code ?? ""}`); // jamais le message : il peut contenir un NIV
    return json({ error: "Erreur interne." }, 500);
  }
};

// Session obligatoire ; pour une mutation, l'en-tête Origin doit être celui du site (CSRF).
export const withUser = (run) => async (request) => {
  const session = await auth().api.getSession({ headers: request.headers });
  if (!session) throw new InputError("Connexion requise.", 401);
  if (request.method !== "GET" && request.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL).origin) {
    throw new InputError("Origine refusée.", 403);
  }
  return run(request, session.user.id);
};

export async function readJson(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new InputError("JSON attendu.", 415);
  const text = await request.text();
  if (text.length > 2000) throw new InputError("Requête trop grande.", 413);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new InputError("JSON invalide.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new InputError("Objet JSON attendu.");
  return body;
}
