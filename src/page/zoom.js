// ---------- Zoom et déplacement dans la figure ----------
// Ajouté après sheet.js : tout passe par aim/zoomAt/zoomReset (sheet.js), seul propriétaire du viewBox.
const zoomBar = document.querySelector(".sb-zoom");
const ZOOM_STEP = 1.5;
zoomBar.querySelector("[data-zoom=in]").addEventListener("click", () => zoomAt(ZOOM_STEP, centre()));
zoomBar.querySelector("[data-zoom=out]").addEventListener("click", () => zoomAt(1 / ZOOM_STEP, centre()));
zoomBar.querySelector("[data-zoom=reset]").addEventListener("click", zoomReset);

// Molette ou pavé tactile : seulement au-dessus de la figure ; la page ne défile pas.
svg.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    zoomAt(1.0015 ** -dy, toView(e.clientX, e.clientY));
  },
  { passive: false },
);

// + / = et − au clavier, focus dans la scène ou sur les boutons de zoom
for (const el of [stage, zoomBar])
  el.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "+" || e.key === "=") zoomAt(ZOOM_STEP, centre());
    else if (e.key === "-" || e.key === "_") zoomAt(1 / ZOOM_STEP, centre());
    else return;
    e.preventDefault();
  });

// Double-clic sur le fond : retour à la vue de repos
svg.addEventListener("dblclick", (e) => { if (!e.target.closest(".car .it")) zoomReset(); });

// Glisser (souris, stylet, un doigt une fois zoomé) et pincer à deux doigts.
// Au repos, touch-action: pan-x pan-y laisse le défilement à un doigt à la page ; zoomé, touch-action: none.
const touches = new Map(); // pointerId → [x, y] écran
let press = null; // premier appui : [x, y]
let panning = false;
let dragged = false; // un glisser a eu lieu : le clic qui suit n'ouvre rien
let pinch = null; // { d, m } distance et milieu précédents

const pair = () => {
  const [a, b] = [...touches.values()];
  return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
};
function panBy(dx, dy) {
  const s = pxPerUnit();
  aim([goal[0] - dx / s, goal[1] - dy / s, goal[2]], false);
}

svg.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 1) { press = [e.clientX, e.clientY]; panning = false; dragged = false; }
  if (touches.size === 2) { pinch = pair(); panning = false; }
});
svg.addEventListener("pointermove", (e) => {
  const prev = touches.get(e.pointerId);
  if (!prev) return;
  const now = [e.clientX, e.clientY];
  touches.set(e.pointerId, now);
  if (touches.size >= 2 && pinch) {
    const next = pair();
    dragged = true;
    if (pinch.d > 0) zoomAt(next.d / pinch.d, toView(...pinch.m), false);
    panBy(next.m[0] - pinch.m[0], next.m[1] - pinch.m[1]);
    pinch = next;
    return;
  }
  if (!panning && press && Math.hypot(now[0] - press[0], now[1] - press[1]) > 4) {
    panning = true;
    dragged = true;
    svg.setPointerCapture?.(e.pointerId);
  }
  if (panning) panBy(now[0] - prev[0], now[1] - prev[1]);
});
function lift(e) {
  touches.delete(e.pointerId);
  if (touches.size < 2) pinch = null;
  if (!touches.size) { press = null; panning = false; }
  else if (touches.size === 1) { press = [...touches.values()][0]; panning = true; }
}
svg.addEventListener("pointerup", lift);
svg.addEventListener("pointercancel", lift);
// Le clic qui termine un glisser ne doit ni ouvrir une fiche ni fermer la vue (capture, avant live.js).
stage.addEventListener(
  "click",
  (e) => {
    if (!dragged) return;
    dragged = false;
    e.stopPropagation();
    e.preventDefault();
  },
  true,
);
