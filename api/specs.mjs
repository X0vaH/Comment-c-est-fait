// GET ?configuration=<id> : lecture publique. Une seule configuration par réponse.
import { getConfiguration } from "../services/catalog.mjs";
import { db } from "../services/db.mjs";
import { handler, json } from "../services/http.mjs";

export default {
  fetch: handler({
    async GET(request) {
      const id = new URL(request.url).searchParams.get("configuration") ?? "";
      if (!/^[a-z0-9-]{1,100}$/.test(id)) return json({ error: "Paramètre « configuration » invalide." }, 400);
      const found = await getConfiguration(db(), id);
      if (!found) return json({ error: "Configuration inconnue." }, 404);
      return json(found, 200, { "Cache-Control": "public, max-age=300" });
    },
  }),
};
