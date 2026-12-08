// Décodage d'un motif par NHTSA vPIC, avec cache d'un an.
const BASE = "https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/";
const YEAR_MS = 365 * 24 * 3600 * 1000;

export async function decodePattern(pattern, { cache, fetch = globalThis.fetch, now = Date.now, timeoutMs = 10000 } = {}) {
  // Garde-fou : un NIV complet ne peut pas sortir par ici.
  if (!/^[A-HJ-NPR-Z0-9]{8}\*[A-HJ-NPR-Z0-9]{2}$/.test(pattern)) throw new Error("Motif de NIV invalide.");
  const hit = await cache?.get(pattern);
  if (hit && now() - hit.fetchedAt < YEAR_MS) return hit.raw;

  let body;
  try {
    const response = await fetch(`${BASE}${pattern}?format=json`, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) throw new Error(`réponse HTTP ${response.status}`);
    body = await response.json();
  } catch (e) {
    const why = e.name === "TimeoutError" ? `aucune réponse après ${timeoutMs} ms` : e.message;
    throw new Error(`vPIC injoignable : ${why}.`, { cause: e });
  }
  const raw = body?.Results?.[0];
  if (!raw) throw new Error("vPIC : réponse sans résultat.");
  if (raw.Make) await cache?.set(pattern, { raw, fetchedAt: now() }); // un échec de décodage n'est pas gardé
  return raw;
}
