// ---------- Parcours (démarrage, données, courant, air, branchements) : une étape allume ses pièces ----------
{
  const tabs = [...document.querySelectorAll(".fl-tabs button")];
  const steps = [...document.querySelectorAll(".fl-panel button")];
  const light = (ids) => {
    // closeSheet rend le focus à l'origine de la fiche : il reste sur le bouton de parcours cliqué.
    const clicked = document.activeElement;
    closeSheet();
    clicked.focus({ preventScroll: true });
    car.toggleAttribute("data-flow", !!ids);
    const on = new Set(ids);
    for (const el of car.querySelectorAll(".it")) el.toggleAttribute("data-lit", on.has(el.dataset.p));
  };
  const idsOfPanel = (panel) => [...panel.querySelectorAll("button")].flatMap((b) => b.dataset.lit.split(" "));
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const open = tab.getAttribute("aria-pressed") !== "true";
      for (const t of tabs) {
        t.setAttribute("aria-pressed", String(t === tab && open));
        document.getElementById(t.getAttribute("aria-controls")).hidden = !(t === tab && open);
      }
      for (const s of steps) s.setAttribute("aria-pressed", "false");
      light(open ? idsOfPanel(document.getElementById(tab.getAttribute("aria-controls"))) : null);
    });
  }
  for (const step of steps) {
    step.addEventListener("click", () => {
      const open = step.getAttribute("aria-pressed") !== "true";
      for (const s of steps) s.setAttribute("aria-pressed", String(s === step && open));
      light(open ? step.dataset.lit.split(" ") : idsOfPanel(step.closest(".fl-panel")));
    });
  }
  for (const b of document.querySelectorAll("[data-open-part]")) {
    b.addEventListener("click", () => openSheet(b.dataset.openPart, b));
  }
}
