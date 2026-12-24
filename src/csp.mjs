// Règle de sécurité d'une page (Content-Security-Policy) : le navigateur refuse tout ce qui n'est pas nommé ici.
// GitHub Pages ne permet pas d'en-têtes HTTP : la règle est dans une balise <meta>, avant le premier script.
// Les scripts écrits dans la page sont permis par leur empreinte, calculée ici ; un script injecté n'en a pas.
import { createHash } from "node:crypto";

const INLINE = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const hash = (text) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;

// À appeler en dernier : changer un script après coup le ferait bloquer.
// connect : sites que la page peut interroger ; frame : sites affichés dans un cadre ; files : la page charge ses propres
// fichiers (.js, sons, moteur d'échecs).
export function withCsp(html, { connect = [], frame = [], files = false } = {}) {
  const own = files ? ["'self'"] : [];
  const rules = {
    "default-src": ["'none'"],
    "script-src": [...own, ...(files ? ["'wasm-unsafe-eval'"] : []), ...new Set([...html.matchAll(INLINE)].map((m) => hash(m[1])))],
    "worker-src": own,
    "style-src": ["'self'", "'unsafe-inline'"], // styles posés sur les éléments (dessins, fenêtres)
    "img-src": ["'self'", "data:", "blob:"], // blob: : fonds d'écran du visiteur
    "media-src": ["'self'", "blob:"],
    "connect-src": [...own, ...connect],
    "frame-src": frame,
    "base-uri": ["'none'"],
    "form-action": ["'none'"],
  };
  const policy = Object.entries(rules).map(([name, list]) => `${name} ${list.join(" ") || "'none'"}`).join("; ");
  return html.replace('<meta charset="utf-8">', (meta) => `${meta}<meta http-equiv="Content-Security-Policy" content="${policy}">`);
}
