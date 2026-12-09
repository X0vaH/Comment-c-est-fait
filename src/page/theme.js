// Changer de thème sans recharger : index.html et dark.html ne diffèrent que par data-theme, les liens et les aperçus.
document.addEventListener("click", (e) => {
  const toggle = e.target.closest(".dk-theme, .nv-theme");
  if (!toggle || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const target = toggle.getAttribute("href");
  const dark = target.endsWith("dark.html");
  const [from, to] = dark ? ["index.html", "dark.html"] : ["dark.html", "index.html"];
  document.body.dataset.theme = dark ? "dark" : "light";
  for (const a of document.querySelectorAll("a[href]")) {
    if (a === toggle || a.host !== location.host) continue;
    a.setAttribute("href", a.getAttribute("href").replace(new RegExp(`${from}(?=$|#)`), to));
  }
  for (const img of document.querySelectorAll(".mv-shot img[data-other]")) {
    const other = img.dataset.other;
    img.dataset.other = img.getAttribute("src");
    img.src = other;
  }
  toggle.setAttribute("href", from);
  const label = `Passer au thème ${dark ? "clair" : "sombre"}`;
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
  for (const f of document.querySelectorAll("iframe.dk-creation, iframe.dk-app")) f.contentWindow.postMessage({ ccf: true, theme: document.body.dataset.theme }, "*");
  // L'adresse suit le thème : un rechargement ou un lien partagé garde le même.
  try { history.replaceState(null, "", target + location.hash); } catch {} // refusé quand la page est ouverte en fichier
});
