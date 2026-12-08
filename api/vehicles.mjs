// GET : mes véhicules. POST { vin, nickname?, configurationId? }. DELETE ?id=
import { db } from "../services/db.mjs";
import { handler, json, readJson, withUser } from "../services/http.mjs";
import { addVehicle, deleteVehicle, listVehicles } from "../services/vehicles.mjs";

export default {
  fetch: handler({
    GET: withUser(async (request, userId) => json({ vehicles: await listVehicles(db(), userId) })),
    POST: withUser(async (request, userId) => json({ vehicle: await addVehicle(db(), userId, await readJson(request)) }, 201)),
    DELETE: withUser(async (request, userId) => {
      const deleted = await deleteVehicle(db(), userId, new URL(request.url).searchParams.get("id"));
      return deleted ? json({ deleted: true }) : json({ error: "Véhicule introuvable." }, 404);
    }),
  }),
};
