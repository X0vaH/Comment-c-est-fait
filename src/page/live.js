const D = __DATA__;
const pinOf = (() => { const ENGINE = D.engine; return __PIN__; })();
const drive = (() => { const ENGINE = D.engine, DRIVE = D.drive, TIRE = D.tire; return __DRIVE__; })();
const motion = (() => { const MOTION = D.motion; return __MOTION__; })(); // facultatif : pièces mobiles (ctx.move)
const readoutOf = (() => __READOUT__)();
const TAU = Math.PI * 2;
const SLOW = D.motion?.slow ?? 40; // ralenti d'affichage
const stage = document.querySelector(".sb-stage");
const svg = stage.querySelector("svg");
const car = svg.querySelector(".car");
const readout = document.querySelector("[data-readout]");
const nameFr = document.querySelector(".sb-part-fr");
const nameEn = document.querySelector(".sb-part-en");
const slider = document.querySelector("[data-throttle]");
const fmt = (v, d = 0) => v.toLocaleString("fr-CA", { minimumFractionDigits: d, maximumFractionDigits: d });
const buttons = [...document.querySelectorAll(".sb-legend button[data-part]")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const pistons = D.pistons.map((p, i) => ({ ...p, el: svg.querySelector(`[data-piston="${i}"]`) }));
const spins = [...svg.querySelectorAll("[data-spin]")].map((g) => ({ frames: [...g.querySelectorAll("[data-frame]")], shown: 0 }));


// ---------- Pièces mobiles (model.motion) ----------
const movers = [...svg.querySelectorAll("[data-move]")].map((el) => ({ el, key: el.dataset.move }));
let wheel = 0; // angle de roue cumulé
let free = 0; // le même angle, sauf si drive() plafonne l'affichage des pièces trop rapides (state.freeRpm)
// Déplacement plan (x, z) d'une face perpendiculaire à y : rotation autour du pivot puis translation, vues en isométrique.
function planar([dx, dz, turn = 0], pivot) {
  const EX = axisVector(D.P, [1, 0, 0]), EZ = axisVector(D.P, [0, 0, 1]);
  const DET = EX[0] * EZ[1] - EX[1] * EZ[0];
  const c = Math.cos(turn), s = Math.sin(turn);
  const u = [c * EX[0] + s * EZ[0], c * EX[1] + s * EZ[1]], v = [c * EZ[0] - s * EX[0], c * EZ[1] - s * EX[1]];
  const m = [0, 1].flatMap((i) => [(u[i] * EZ[1] - v[i] * EX[1]) / DET, (v[i] * EX[0] - u[i] * EZ[0]) / DET]);
  const [x, y] = iso(pivot, D.P);
  const e = x + dx * EX[0] + dz * EZ[0] - m[0] * x - m[1] * y, f = y + dx * EX[1] + dz * EZ[1] - m[2] * x - m[3] * y;
  return `matrix(${[m[0], m[2], m[1], m[3]].map((n) => n.toFixed(4))},${e.toFixed(2)},${f.toFixed(2)})`;
}
function pose(angle, loose = angle) {
  const moves = motion(angle, loose);
  for (const { el, key } of movers) if (moves[key]) el.setAttribute("transform", planar(moves[key], D.movers[key]));
}

// ---------- Sélection d'une pièce ----------
function select(part) {
  for (const el of car.querySelectorAll(".it[data-on]")) el.removeAttribute("data-on");
  if (part) {
    for (const el of car.querySelectorAll(`.it[data-p="${part}"]`)) el.setAttribute("data-on", "");
    // Une pièce masquée n'atténue pas le reste.
    car.toggleAttribute("data-sel", !!car.querySelector(`.it[data-p="${part}"]:not([data-off])`));
    const { fr, en, sys } = D.parts[part];
    const [sysFr, sysEn] = D.systems[sys];
    nameFr.textContent = fr;
    nameEn.textContent = `${en} · ${sysFr} / ${sysEn}`;
  } else {
    car.removeAttribute("data-sel");
    nameFr.textContent = D.store ? "Survolez une pièce" : "Survolez un élément";
    nameEn.textContent = "Hover a part";
  }
  for (const b of buttons) b.toggleAttribute("data-on", b.dataset.part === part);
}
car.addEventListener("pointerover", (e) => {
  const it = e.target.closest(".it");
  if (!it) return;
  select(it.dataset.p);
});
car.addEventListener("pointerleave", () => select(null));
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

// ---------- Conduite (modèle avec drive : sans commande, rien n'est animé) ----------
if (slider) {
let throttle = 0;
let target = 0;
let touched = false;
let idleTimer = 0;
let clock = 0;
let crank = 0;
let frame = 0;
let last = 0;
let visible = false;
const steer = (t) => {
  touched = true;
  target = Math.max(0, Math.min(1, t));
  slider.value = String(Math.round(target * 100));
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { touched = false; clock = 0; run(); }, 6000);
  run();
};
slider.addEventListener("input", () => steer(slider.value / 100));
stage.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowUp") steer(target + 0.1);
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown") steer(target - 0.1);
  else if (e.key === "Home") steer(0);
  else if (e.key === "End") steer(1);
  else return;
  e.preventDefault();
});
// Visite au repos : ralenti, accélération douce, croisière, retour
const tour = (t) => {
  const c = t % 24;
  if (c < 4) return 0;
  if (c < 10) return ((c - 4) / 6) * 0.75;
  if (c < 16) return 0.55;
  if (c < 20) return 0.55 - ((c - 16) / 4) * 0.55;
  return 0;
};
function draw(state) {
  if (motion) pose(wheel, free);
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
  const text = readoutOf ? readoutOf(state, wheel) : `${fmt(Math.round(state.rpm / 10) * 10)} tr/min · ${fmt(state.kmh)} km/h · CVT ${fmt(state.ratio, 2)}${state.slip ? " (convertisseur)" : ""}`;
  if (readout.textContent !== text) readout.textContent = text;
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (!touched && !still.matches) { clock += dt; target = tour(clock); slider.value = String(Math.round(target * 100)); }
  throttle += (target - throttle) * (1 - Math.exp(-dt / 0.6));
  const state = drive(throttle);
  if (!still.matches) {
    crank += ((state.rpm / 60) * TAU * dt) / SLOW;
    wheel += ((state.wheelRpm / 60) * TAU * dt) / SLOW;
    free = state.freeRpm ? free + ((state.freeRpm / 60) * TAU * dt) / SLOW : wheel;
  }
  draw(state);
  frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); else { cancelAnimationFrame(frame); frame = 0; } }, { rootMargin: "120px 0px" }).observe(stage);
draw(drive(0));
}
