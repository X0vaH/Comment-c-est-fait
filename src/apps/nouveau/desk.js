// ---------- Nouveau modèle : le texte devient un prompt. Rien n'est envoyé. ----------
const form = desk.querySelector(".dk-form");
const result = desk.querySelector(".dk-result");
const output = result.querySelector("textarea");
const status = result.querySelector("[role=status]");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.querySelector("input").value.trim();
  const wish = form.querySelector("textarea").value.trim();
  if (!name) return;
  // Seulement la demande : la procédure est dans CLAUDE.md et les consignes dans .claude/agents/.
  output.value = [`Nouveau modèle : ${name}.`, wish ? `Ce que je veux voir : ${wish}` : "", "Suis la procédure « Nouveau modèle » de CLAUDE.md."].filter(Boolean).join("\n");
  result.hidden = false;
  status.textContent = "";
  output.focus();
});
result.querySelector("[data-copy]").addEventListener("click", async () => {
  output.select();
  try {
    await navigator.clipboard.writeText(output.value);
    status.textContent = "Copié.";
  } catch {
    status.textContent = "Texte sélectionné : fais Ctrl+C.";
  }
});

