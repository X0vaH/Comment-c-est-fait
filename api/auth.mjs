// /api/auth/* (Better Auth). vercel.json réécrit /api/auth/:path* vers /api/auth?__path=:path*.
import { auth } from "../services/auth.mjs";
import { json } from "../services/http.mjs";

export default {
  async fetch(request) {
    try {
      const url = new URL(request.url);
      const path = url.searchParams.get("__path");
      if (path !== null) {
        url.pathname = `/api/auth/${path}`;
        url.searchParams.delete("__path");
        const body = request.body ? await request.arrayBuffer() : undefined;
        request = new Request(url, { method: request.method, headers: request.headers, body });
      }
      return await auth().handler(request);
    } catch (e) {
      console.error(`api/auth: ${e?.name ?? "Error"} ${e?.code ?? ""}`);
      return json({ error: "Erreur interne." }, 500);
    }
  },
};
