// POST { vin } -> résultat d'identification (contrat). POST pour que le NIV ne figure dans aucune URL.
import { db } from "../services/db.mjs";
import { handler, json, readJson, withUser } from "../services/http.mjs";
import { identify } from "../services/identify.mjs";
import { prismaCache } from "../services/prisma-cache.mjs";
import { InputError } from "../services/vehicles.mjs";
import { validateVin } from "../services/vin.mjs";

export default {
  fetch: handler({
    POST: withUser(async (request) => {
      const { vin } = await readJson(request);
      if (typeof vin !== "string" || vin.length > 40) throw new InputError("NIV attendu.");
      const { valid, error } = validateVin(vin);
      if (!valid) throw new InputError(error);
      try {
        return json(await identify(vin, { cache: prismaCache(db()) }));
      } catch (e) {
        if (e.message.startsWith("vPIC")) throw new InputError("Service d'identification indisponible.", 502);
        throw e;
      }
    }),
  }),
};
