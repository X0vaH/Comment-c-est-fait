// Compte, mes véhicules et ajout par NIV. Tout texte venu du serveur passe par textContent.
const $ = (s) => document.querySelector(s);
const msg = $("[data-msg]");
const authForm = $("[data-auth]");
const userBox = $("[data-user]");
const list = $("[data-list]");
const addForm = $("[data-add]");
const found = $("[data-found]");
const say = (text) => { msg.textContent = text; };
const make = (tag, text) => Object.assign(document.createElement(tag), text == null ? {} : { textContent: text });

// Codes d'erreur de Better Auth (en anglais) traduits.
const AUTH = {
  INVALID_EMAIL_OR_PASSWORD: "Courriel ou mot de passe incorrect.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec ce courriel.",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec ce courriel.",
  PASSWORD_TOO_SHORT: "Mot de passe trop court (8 caractères au moins).",
  PASSWORD_TOO_LONG: "Mot de passe trop long.",
  INVALID_EMAIL: "Courriel invalide.",
};
async function api(path, body, method = body ? "POST" : "GET") {
  const response = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body && JSON.stringify(body) });
  const data = await response.json().catch(() => undefined);
  if (data === undefined || !response.ok) {
    const error = new Error(data?.error ?? AUTH[data?.code] ?? (data?.message ? "La demande a été refusée." : "Le service n'est pas disponible ici."));
    error.status = response.status;
    throw error;
  }
  return data;
}
// Un clic à la fois, et toute erreur s'affiche.
let busy = false;
const run = (task) => async (event) => {
  event?.preventDefault();
  if (busy) return;
  busy = true;
  say("Un instant…");
  try {
    await task(event);
  } catch (e) {
    say(e.status === 429 ? "Trop d'essais. Réessayez dans un moment." : e.message);
  }
  busy = false;
};

const nameOf = (c) => (c ? `${c.make} ${c.model} ${c.year} · ${c.engine} · ${c.transmission} · ${c.drive}` : "Sans fiche technique");
const configurations = new Map();
async function configurationOf(id) {
  if (!id) return null;
  if (!configurations.has(id)) configurations.set(id, (await api(`/api/specs?configuration=${encodeURIComponent(id)}`)).configuration);
  return configurations.get(id);
}

async function showVehicles() {
  const { vehicles } = await api("/api/vehicles");
  const rows = [];
  for (const v of vehicles) {
    const c = await configurationOf(v.configurationId);
    const row = make("li");
    row.append(make("strong", v.nickname || (c ? `${c.make} ${c.model} ${c.year}` : "Véhicule")), make("span", nameOf(c)), make("span", `NIV se terminant par ${v.vin.slice(-6)}`));
    if (c?.drawing && /^[a-z0-9-]+$/.test(c.drawing)) {
      const link = make("a", "Voir l'anatomie →");
      link.href = `${c.drawing}/${$(".ac").dataset.drawing}`;
      row.append(link);
    }
    const remove = make("button", "Retirer");
    remove.type = "button";
    remove.addEventListener("click", run(async () => {
      if (!confirm("Retirer ce véhicule de votre compte ?")) return say("");
      await api(`/api/vehicles?id=${encodeURIComponent(v.id)}`, null, "DELETE");
      await showVehicles();
      say("Véhicule retiré.");
    }));
    row.append(remove);
    rows.push(row);
  }
  list.replaceChildren(...(rows.length ? rows : [make("li", "Aucun véhicule enregistré.")]));
}

async function showSession() {
  const session = await api("/api/auth/get-session");
  authForm.hidden = Boolean(session?.user);
  userBox.hidden = !session?.user;
  if (session?.user) {
    $("[data-who]").textContent = session.user.email;
    await showVehicles();
  }
}

authForm.addEventListener("submit", run(async (event) => {
  const { email, password } = Object.fromEntries(new FormData(authForm));
  if (event.submitter?.value === "up") await api("/api/auth/sign-up/email", { email, password, name: email.split("@")[0] });
  else await api("/api/auth/sign-in/email", { email, password });
  authForm.reset();
  await showSession();
  say("Connecté.");
}));
$("[data-out]").addEventListener("click", run(async () => {
  await api("/api/auth/sign-out", {});
  found.hidden = true;
  found.replaceChildren();
  list.replaceChildren();
  addForm.reset();
  await showSession();
  say("Déconnecté.");
}));

addForm.addEventListener("input", () => { found.hidden = true; found.replaceChildren(); });
addForm.addEventListener("submit", run(async () => {
  const { vin, nickname } = Object.fromEntries(new FormData(addForm));
  const result = await api("/api/vin", { vin });
  if (result.status === "unknown") return say("Ce NIV n'a pas pu être identifié.");
  const { make: brand, model, year } = result.decoded;
  const nodes = [make("h2", `${brand} ${model} ${year}`)];
  const choices = [];
  for (const id of result.candidates) choices.push([id, nameOf(await configurationOf(id))]);
  if (!choices.length) {
    nodes.push(make("p", "Identifié, mais sans fiche technique ni anatomie pour l'instant."));
    choices.push([null, "sans fiche technique"]);
  } else nodes.push(make("p", "Confirmez la configuration de votre véhicule :"));
  for (const [id, label] of choices) {
    const button = make("button", `Enregistrer : ${label}`);
    button.type = "button";
    button.addEventListener("click", run(async () => {
      await api("/api/vehicles", { vin, nickname: nickname || null, configurationId: id });
      addForm.reset();
      found.hidden = true;
      await showVehicles();
      say("Véhicule enregistré.");
    }));
    nodes.push(button);
  }
  found.replaceChildren(...nodes);
  found.hidden = false;
  say("Véhicule identifié.");
}));

run(async () => {
  await showSession();
  say("");
})();
