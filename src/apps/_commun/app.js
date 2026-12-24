// Commun aux applis qui ont leur propre page : lien avec le bureau et question dans la page.
export const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls ?? "", textContent: text ?? "" });

// Suit le thème et le style du bureau, et prévient quand la fenêtre est cachée (fermée ou réduite) ou montrée.
// Retourne une fonction : la fenêtre est-elle visible ? Hors du bureau, l'appli l'est toujours.
export function followDesk(onVisible = () => {}) {
  let visible = true;
  if (window.parent === window) return () => visible;
  try {
    const { theme, os } = window.parent.document.body.dataset;
    document.body.dataset.theme = theme || document.body.dataset.theme;
    if (os) document.body.dataset.os = os;
    // Fenêtre déjà fermée avant la fin du chargement
    const win = window.frameElement.closest(".dk-win");
    visible = !win.hidden && !win.hasAttribute("data-min");
  } catch {}
  addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data?.ccf) return;
    if (e.data.theme === "light" || e.data.theme === "dark") document.body.dataset.theme = e.data.theme;
    if (typeof e.data.os === "string") document.body.dataset.os = e.data.os;
    if (typeof e.data.visible === "boolean" && e.data.visible !== visible) {
      visible = e.data.visible;
      onVisible(visible);
    }
  });
  return () => visible;
}

// Remplace confirm(), qui bloquerait tout le bureau. Résout vrai seulement si on confirme (Échap : faux).
export function ask(question, yes) {
  const box = make("dialog", "ask");
  const confirm = make("button", "btn btn-main", yes);
  const cancel = make("button", "btn", "Annuler");
  const row = make("div");
  confirm.dataset.yes = "";
  row.append(cancel, confirm);
  box.append(make("p", "", question), row);
  document.body.append(box);
  return new Promise((done) => {
    confirm.addEventListener("click", () => box.close("oui"));
    cancel.addEventListener("click", () => box.close());
    box.addEventListener("close", () => { box.remove(); done(box.returnValue === "oui"); });
    box.showModal();
  });
}
