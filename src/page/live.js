const D = __DATA__;
const pinOf = (() => { const ENGINE = D.engine; return __PIN__; })();
const drive = (() => { const ENGINE = D.engine, DRIVE = D.drive, TIRE = D.tire; return __DRIVE__; })();
const TAU = Math.PI * 2;
const SLOW = 40; // ralenti d'affichage
const stage = document.querySelector(".sb-stage");
const svg = stage.querySelector("svg");
const car = svg.querySelector(".car");
const buttons = [...document.querySelectorAll(".sb-legend button[data-part]")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const pistons = D.pistons.map((p, i) => ({ ...p, el: svg.querySelector(`[data-piston="${i}"]`) }));
const spins = [...svg.querySelectorAll("[data-spin]")].map((g) => ({ frames: [...g.querySelectorAll("[data-frame]")], shown: 0 }));

// ---------- Sélection d'une pièce ----------
let hover = null;
function select(part) {
  for (const el of car.querySelectorAll(".it[data-on]")) el.removeAttribute("data-on");
  if (part) {
    for (const el of car.querySelectorAll(`.it[data-p="${part}"]`)) el.setAttribute("data-on", "");
    // Une pièce masquée n'atténue pas le reste.
    car.toggleAttribute("data-sel", !!car.querySelector(`.it[data-p="${part}"]:not([data-off])`));
  } else {
    car.removeAttribute("data-sel");
  }
  for (const b of buttons) b.toggleAttribute("data-on", b.dataset.part === part);
}
car.addEventListener("pointerover", (e) => {
  const it = e.target.closest(".it");
  if (!it) return;
  hover = it.dataset.p;
  select(hover);
});
car.addEventListener("pointerleave", () => { hover = null; select(null); });
// Le clic ouvre la fiche (sheet.js) ; un clic sur le fond la referme.
car.addEventListener("click", (e) => {
  const it = e.target.closest(".it");
  if (it) openSheet(it.dataset.p);
});
svg.addEventListener("click", (e) => { if (!e.target.closest(".car .it")) closeSheet(); });
for (const b of buttons) {
  b.addEventListener("pointerenter", () => select(b.dataset.part));
  b.addEventListener("pointerleave", () => select(null));
  b.addEventListener("focus", () => select(b.dataset.part));
  b.addEventListener("blur", () => select(null));
  b.addEventListener("click", () => openSheet(b.dataset.part, b));
}

// ---------- Conduite ----------
let throttle = 0;
let clock = 0;
let crank = 0;
let wheel = 0;
let frame = 0;
let last = 0;
let visible = false;
// Visite au repos : ralenti, accélération douce, croisière, retour
const tour = (t) => {
  const c = t % 24;
  if (c < 4) return 0;
  if (c < 10) return ((c - 4) / 6) * 0.75;
  if (c < 16) return 0.55;
  if (c < 20) return 0.55 - ((c - 16) / 4) * 0.55;
  return 0;
};
function draw() {
  for (const p of pistons) {
    const phase = p.n <= 2 ? 0 : Math.PI;
    const dy = p.side * (pinOf(crank + phase) - p.y0);
    p.el.setAttribute("transform", translateAlong(D.P, [0, dy, 0]));
  }
  const f = Math.floor(((((-wheel) % (TAU / 5)) + TAU / 5) % (TAU / 5)) / (TAU / 5) * D.spin) % D.spin;
  for (const s of spins) {
    if (s.shown === f) continue;
    s.frames[s.shown].style.display = "none";
    s.frames[f].style.display = "";
    s.shown = f;
  }
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (!still.matches) clock += dt;
  throttle += (tour(clock) - throttle) * (1 - Math.exp(-dt / 0.6));
  const state = drive(throttle);
  if (!still.matches) {
    crank += ((state.rpm / 60) * TAU * dt) / SLOW;
    wheel += ((state.wheelRpm / 60) * TAU * dt) / SLOW;
  }
  draw();
  frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); else { cancelAnimationFrame(frame); frame = 0; } }, { rootMargin: "120px 0px" }).observe(stage);
draw();
