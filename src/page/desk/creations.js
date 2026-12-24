// Chaque création s'ouvre sur le bureau, sans changer de page : son cadre est découpé selon ses fenêtres (frames.js).
// Elle reste ouverte tant qu'on ne ferme pas ses fenêtres. Le cadre reste invisible jusqu'à ce qu'elles soient placées.
const creations = new Map(); // slug → cadre
let opened = 0;
const slugOf = (href) => href.split("/")[0];
function ready(frame) {
  frame.setAttribute("data-ready", "");
  desk.removeAttribute("data-loading");
}
function openCreation(href) {
  let frame = creations.get(slugOf(href));
  if (frame) {
    frame.contentWindow.postMessage({ ccf: true, show: true }, "*");
  } else {
    // name : décalage en cascade des fenêtres de la création suivante, puis place prise par les icônes (frames.js)
    frame = Object.assign(document.createElement("iframe"), { className: "dk-creation", name: `ccf-${opened++ % 5}-${parseInt(desk.style.getPropertyValue("--icons"), 10) - inset("left")}`, src: href, title: "Création ouverte" });
    creations.set(slugOf(href), frame);
    desk.setAttribute("data-loading", "");
    // Filet : une page sans fenêtres (petit écran) s'affiche dès son chargement.
    frame.addEventListener("load", () => setTimeout(() => ready(frame), 400));
    desk.append(frame);
  }
  front(frame);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest(".mv-card a, .xp-cal a");
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  openCreation(a.getAttribute("href"));
});
addEventListener("message", (e) => {
  const [slug, frame] = [...creations].find(([, f]) => f.contentWindow === e.source) ?? [];
  if (!frame || !e.data?.ccf) return;
  if (e.data.closed) {
    frame.remove();
    creations.delete(slug);
    creationTasks.delete(slug);
    drawTasks();
    return;
  }
  if (e.data.front) { front(frame); active = `${slug}:${e.data.key}`; drawTasks(); }
  if (Array.isArray(e.data.tasks)) { creationTasks.set(slug, e.data.tasks); drawTasks(); }
  // Marge pour les ombres ; sans rectangles (petit écran), le cadre reste entier.
  if (Array.isArray(e.data.rects)) {
    frame.style.clipPath = !e.data.rects.length ? "inset(0 100% 100% 0)" : `path("${e.data.rects.map((r) => { const [x, y, w, h] = r.map(Number); return `M${x - 8} ${y - 8}h${w + 22}v${h + 22}h${-w - 22}z`; }).join("")}")`;
    ready(frame);
  }
});

// « Mes créations » depuis une anatomie : index.html#creations
const fromHash = () => open(location.hash.slice(1));
addEventListener("hashchange", fromHash);
open("bienvenue");
fromHash();

