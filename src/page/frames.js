// ---------- Ouverte depuis le bureau : la création devient trois fenêtres (Légende, Anatomie, Informations) ----------
// En tête du module de la page. Le bureau (desktop.js) découpe son cadre selon les rectangles envoyés ici :
// ce qui est hors des fenêtres reste cliquable. Sous 900 px, la page garde sa mise en page d'une seule fenêtre.
if (window.parent !== window) {
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" });
  const $ = (s) => document.querySelector(s);
  const tell = (message) => window.parent.postMessage({ ccf: true, ...message }, "*");
  const wide = innerWidth >= 900;
  const figure = $("figure.sb");
  const wins = [];
  let top = 1;
  document.documentElement.classList.add("fr-root");
  document.body.dataset.frames = wide ? "wide" : "narrow";

  const report = () => {
    if (!wide) return;
    const shown = wins.filter((w) => !w.hidden && !w.hasAttribute("data-min"));
    tell({ rects: shown.map((w) => [w.offsetLeft, w.offsetTop, w.offsetWidth, w.offsetHeight]), tasks: wins.filter((w) => !w.hidden).map((w) => ({ key: w.dataset.key, title: w.getAttribute("aria-label"), min: w.hasAttribute("data-min") })) });
  };
  const raise = (win) => { win.style.zIndex = ++top; tell({ front: true, key: win.dataset.key }); };
  const toggleMax = (win, button) => {
    const on = win.toggleAttribute("data-max");
    button.textContent = on ? "❐" : "▢";
    button.title = on ? "Restaurer" : "Agrandir";
    raise(win);
    report();
  };
  const frame = (key, title, content) => {
    const win = make("section", `fr-win fr-${key}`);
    const bar = make("div", "fr-bar");
    const close = make("button", "fr-close", "×");
    const minimize = make("button", "fr-min", "–");
    const maximize = make("button", "fr-max", "▢");
    for (const [b, label] of [[close, "Fermer"], [minimize, "Réduire"], [maximize, "Agrandir"]]) { b.type = "button"; b.setAttribute("aria-label", `${label} ${title}`); b.title = label; }
    bar.append(make("h2", "", title), minimize, maximize, close);
    win.dataset.key = key;
    minimize.addEventListener("click", () => { win.dataset.min = ""; report(); });
    maximize.addEventListener("click", () => toggleMax(win, maximize));
    bar.addEventListener("dblclick", (e) => { if (!e.target.closest("button")) toggleMax(win, maximize); });
    const body = make("div", "fr-body");
    body.append(...content);
    win.setAttribute("aria-label", title);
    win.append(bar, body);
    win.addEventListener("pointerdown", () => raise(win));
    close.addEventListener("click", () => {
      win.hidden = true;
      report();
      if (wins.every((w) => w.hidden)) tell({ closed: true });
    });
    bar.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest("button") || win.hasAttribute("data-max")) return;
      const sx = e.clientX - win.offsetLeft, sy = e.clientY - win.offsetTop;
      win.style.margin = "0";
      bar.setPointerCapture(e.pointerId);
      const move = (m) => {
        win.style.left = `${Math.max(0, Math.min(innerWidth - 80, m.clientX - sx))}px`;
        win.style.top = `${Math.max(0, Math.min(innerHeight - 40, m.clientY - sy))}px`;
        report();
      };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("lostpointercapture", () => bar.removeEventListener("pointermove", move), { once: true });
    });
    wins.push(win);
    return win;
  };

  const shift = (Number(window.name.split("-")[1]) || 0) * 28;
  if (wide) {
    document.documentElement.style.setProperty("--fr-left", `${Math.max(124, (Number(window.name.split("-")[2]) || 0) - 26)}px`);
    const legend = $(".sb-legend"), plate = $(".sb .iso-plate"), sheet = $(".sb-sheet");
    const info = [make("p", "fr-hint", "Clique une pièce dans la légende ou sur le dessin pour voir sa fiche."), sheet, ...[".fl", ".px", ".niv", "footer.ft"].map($).filter(Boolean)];
    const infoWin = frame("info", "Informations", info);
    figure.append(frame("legend", "Légende", [legend]), frame("anatomy", `Anatomie : ${document.title}`, [plate]), infoWin);
    // Nouvelle fiche : elle est en haut de la fenêtre « Informations ».
    new MutationObserver(() => { infoWin.hidden = false; infoWin.removeAttribute("data-min"); infoWin.lastChild.scrollTop = 0; report(); }).observe(sheet, { childList: true });
    for (const w of wins) w.style.translate = "none", w.style.marginLeft = `${shift}px`, w.style.marginTop = `${shift}px`;
    const sizes = new ResizeObserver(report);
    for (const w of wins) sizes.observe(w);
  }

  addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data?.ccf) return;
    if (e.data.theme === "light" || e.data.theme === "dark") document.body.dataset.theme = e.data.theme;
    if (e.data.show) { for (const w of wins) { w.hidden = false; w.removeAttribute("data-min"); } report(); }
    // Touche de la barre des tâches : restaure, réduit ou met au premier plan.
    if (e.data.task) {
      const w = wins.find((x) => x.dataset.key === e.data.task);
      if (!w) return;
      if (w.hasAttribute("data-min")) { w.removeAttribute("data-min"); raise(w); }
      else if (Number(w.style.zIndex || 0) === top) w.dataset.min = "";
      else raise(w);
      report();
    }
  });
}
// Petit écran : une seule fenêtre, avec son bouton pour revenir au bureau.
if (window.parent !== window && document.body.dataset.frames === "narrow") {
  const back = Object.assign(document.createElement("button"), { type: "button", className: "fr-back", textContent: "× Fermer" });
  back.addEventListener("click", () => window.parent.postMessage({ ccf: true, closed: true }, "*"));
  document.querySelector(".iso-page").prepend(back);
}
