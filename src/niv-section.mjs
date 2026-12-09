// Identification par NIV, affichée sous l'anatomie des véhicules.
import { readFileSync } from "node:fs";
import { loadConfigurations } from "../services/specs.mjs";
import { detailsOf } from "./niv-data.mjs";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

// pages : { slug: lien relatif vers son anatomie }
export function nivSection(pages) {
  const data = JSON.stringify({ configurations: loadConfigurations().map((c) => ({ ...c, details: detailsOf(c) })), pages }).replace(/</g, "\\u003c");
  // Les mêmes fonctions que le terminal (services/), insérées sans leurs « export » ; le bloc évite les collisions de noms.
  const code = (path) => source(path).replace(/^export /gm, "");
  const script = `\n{\n${code("../services/vin.mjs")}${code("../services/match.mjs")}${code("./page/niv.js").replace("__NIV__", () => data)}}\n`;
  const html = `<section class="niv" id="niv" aria-labelledby="niv-h"><h2 id="niv-h">Identifier un véhicule</h2><form class="niv-form" novalidate><label for="niv-input">NIV (17 caractères)</label><div class="niv-row"><input class="niv-input" id="niv-input" type="text" maxlength="25" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button type="submit">Identifier</button></div><span class="niv-reveal"><label><input type="checkbox"> Montrer pendant la saisie</label></span></form><p class="niv-note">Le NIV n'est pas conservé. Le numéro de série ne quitte pas ton appareil.</p><p class="niv-status" role="status"></p><div class="niv-result"></div></section>`;
  return { html, script, css: source("./page/niv.css") };
}
