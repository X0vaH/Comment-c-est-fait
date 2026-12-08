// Page « Mon compte » : docs/compte.html (clair) et docs/compte-dark.html. Elle exige l'API (api/) à la même adresse.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";

export function buildAccount({ root, theme }) {
  const light = theme === "light";
  const read = (f) => readFileSync(join(root, "src/page", f), "utf8");
  const back = light ? "index.html" : "dark.html";
  const body = `<style>${read("gallery.css")}${read("account.css")}</style>
<main class="ac" data-drawing="${light ? "index.html" : "dark.html"}">
<p class="mv-kicker"><span><a href="${back}">← Mes véhicules</a></span><span class="mv-theme"><a href="${light ? "compte-dark.html" : "compte.html"}">${light ? "Thème sombre" : "Thème clair"}</a></span></p>
<h1>Mon compte</h1>
<p class="ac-msg" role="status" aria-live="polite" data-msg>Chargement…</p>
<form data-auth hidden>
  <h2>Connexion ou inscription</h2>
  <label>Courriel<input type="email" name="email" autocomplete="email" required></label>
  <label>Mot de passe (8 caractères au moins)<input type="password" name="password" autocomplete="current-password" minlength="8" required></label>
  <p class="ac-row"><button type="submit" value="in">Se connecter</button><button type="submit" value="up">Créer un compte</button></p>
</form>
<section data-user hidden>
  <p class="ac-row"><span data-who></span><button type="button" data-out>Se déconnecter</button></p>
  <h2>Mes véhicules</h2>
  <ul class="ac-list" data-list></ul>
  <form data-add>
    <h2>Ajouter un véhicule</h2>
    <label>NIV (17 caractères)<input name="vin" required minlength="17" maxlength="17" autocomplete="off" spellcheck="false"></label>
    <label>Surnom (facultatif)<input name="nickname" maxlength="50"></label>
    <p class="ac-row"><button type="submit">Identifier</button></p>
    <p class="ac-note">Seul le début du NIV, sans le numéro de série, est envoyé au service de décodage. Le NIV complet est conservé dans votre compte.</p>
  </form>
  <div data-found hidden></div>
</section>
</main>`;
  const html = k.pageHtml({ title: "Mon compte · My car", theme, body, script: read("account.js"), width: 720 }).replace('<html lang="en">', '<html lang="fr-CA">');
  const name = `docs/${light ? "compte.html" : "compte-dark.html"}`;
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, name), html);
  return name;
}
