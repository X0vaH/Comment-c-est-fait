// Applique le style du bureau (src/styles.mjs) et la couleur de barre choisis dans les paramètres de l'accueil.
(function apply() {
  if (!apply.watching) { apply.watching = true; addEventListener("storage", () => apply()); }
  document.body.style.removeProperty("--bar");
  document.body.style.removeProperty("--bar-ink");
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem("ccf-barre")) ?? {}; } catch {}
  document.body.dataset.os = __OS__.includes(prefs.style) ? prefs.style : "xp";
  if (/^#[0-9a-f]{6}$/i.test(prefs.color ?? "")) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(prefs.color.slice(i, i + 2), 16));
    document.body.style.setProperty("--bar", prefs.color);
    document.body.style.setProperty("--bar-ink", r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111" : "#fff");
  }
})();
