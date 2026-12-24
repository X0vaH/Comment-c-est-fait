// ---------- Paramètres : style du bureau, icônes et couleur de la barre des tâches ----------
const PREFS = "ccf-barre";
const settings = wins.get("parametres");
const colorInput = settings.querySelector("input[type=color]");
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem(PREFS)) ?? {}; } catch {}
function applyPrefs() {
  const style = STYLES.find((s) => s.id === prefs.style) ?? STYLES[0];
  const icons = prefs.icons === "origine" || Object.hasOwn(ICON_SETS, prefs.icons ?? "") ? prefs.icons : "";
  setLook(style, icons);
  settings.querySelector(`input[name="style"][value="${style.id}"]`).checked = true;
  settings.querySelector(`input[name="icons"][value="${icons}"]`).checked = true;
  if (/^#[0-9a-f]{6}$/i.test(prefs.color ?? "")) {
    bar.style.setProperty("--bar", prefs.color);
    // Texte noir sur une couleur claire, blanc sur une couleur foncée
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(prefs.color.slice(i, i + 2), 16));
    bar.style.setProperty("--bar-ink", r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111" : "#fff");
  } else {
    bar.style.removeProperty("--bar");
    bar.style.removeProperty("--bar-ink");
  }
  colorInput.value = prefs.color ?? style.bar;
}
function savePrefs(change) {
  Object.assign(prefs, change);
  try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch {}
  applyPrefs();
}
for (const radio of settings.querySelectorAll("input[type=radio]")) radio.addEventListener("change", () => savePrefs({ [radio.name]: radio.value }));
colorInput.addEventListener("input", () => savePrefs({ color: colorInput.value }));
settings.querySelector("[data-color-reset]").addEventListener("click", () => savePrefs({ color: undefined }));
applyPrefs();

