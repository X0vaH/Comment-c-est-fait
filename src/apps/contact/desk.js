// ---------- Me contacter : copier le courriel, si aucun logiciel de courriel n'est réglé ----------
document.getElementById("copy-mail").addEventListener("click", async ({ currentTarget }) => {
  const done = document.getElementById("copy-done");
  try {
    await navigator.clipboard.writeText(currentTarget.dataset.email);
    done.textContent = "Copié.";
  } catch {
    done.textContent = "Copie impossible : sélectionne l'adresse plus haut.";
  }
});
