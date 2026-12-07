// Subaru Impreza 2013 2.0i berline : châssis roulant isométrique, pièces nommées en français et en anglais.
// node build.mjs [--light] [--audit]
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import * as A from "./kit/audit.mjs";
import { tubePieces, tubeSvg } from "./kit/tube.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";
import { CAR, ENGINE, DRIVE, TIRE, pinOf } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const THEME = process.argv.includes("--light") ? "light" : "dark";
const TAU = Math.PI * 2;

const W = 1200;
const H = 610;
const AZIMUTH = 58;
const ELEVATION = 38;

// ---------- Implantation (1 unité = 10 mm, x vers l'avant, y vers la gauche, z vers le haut) ----------
const FA = CAR.length / 2 - CAR.overhangFront; // essieu avant
const RA = FA - CAR.wheelbase; // essieu arrière
const TF = CAR.trackFront / 2;
const TRR = CAR.trackRear / 2;
const WZ = TIRE.radius;
const HALF = TIRE.width / 2;
const CRANK_Z = 50;
const BORE_R = ENGINE.bore / 2;
const CYL = [
  { n: 1, x: 172, side: -1 },
  { n: 2, x: 167, side: 1 },
  { n: 3, x: 162.2, side: -1 },
  { n: 4, x: 157.2, side: 1 },
];
const PISTON_LEN = 5;

const P = k.fitProjection(
  [
    [CAR.length / 2, -CAR.width / 2, 0],
    [CAR.length / 2, CAR.width / 2, 0],
    [-CAR.length / 2, -CAR.width / 2, 0],
    [-CAR.length / 2, CAR.width / 2, 0],
    [25, 50, 100],
    [-80, -60, 95],
    [-80, 60, 95],
  ],
  W,
  H,
  { pad: 40, azimuth: AZIMUTH, elevation: ELEVATION },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (pts, style) => k.dotsSvg(pts, style);
const TOWARD = k.towardViewer(P);

// ---------- Pièces : nom français, nom anglais, système ----------
const SYSTEMS = {
  body: ["Caisse et structure", "Body structure"],
  engine: ["Moteur boxer FB20", "FB20 boxer engine"],
  air: ["Admission et échappement", "Intake and exhaust"],
  cool: ["Refroidissement", "Cooling"],
  drive: ["Transmission intégrale", "Symmetrical AWD drivetrain"],
  susp: ["Suspension et direction", "Suspension and steering"],
  brake: ["Freins", "Brakes"],
  wheel: ["Roues et pneus", "Wheels and tires"],
  elec: ["Carburant et électricité", "Fuel and electrical"],
  cabin: ["Habitacle", "Interior"],
};
const PARTS = {
  floor: ["Plancher", "Floor pan", "body"],
  radsup: ["Support de radiateur", "Radiator core support", "body"],
  sill: ["Bas de caisse", "Rocker panel (sill)", "body"],
  rail: ["Longeron avant", "Front frame rail", "body"],
  tower: ["Tourelle d'amortisseur", "Strut tower", "body"],
  apron: ["Passage de roue", "Wheel-house apron", "body"],
  firewall: ["Tablier (coupe)", "Firewall (cut away)", "body"],
  crossF: ["Berceau avant", "Front crossmember", "body"],
  crossR: ["Berceau arrière", "Rear subframe", "body"],
  bumperF: ["Poutre de pare-chocs avant", "Front bumper beam", "body"],
  bumperR: ["Poutre de pare-chocs arrière", "Rear bumper beam", "body"],
  crash: ["Absorbeur de choc", "Crash box", "body"],
  trunk: ["Plancher de coffre", "Trunk floor", "body"],
  spare: ["Roue de secours", "Spare wheel", "body"],
  block: ["Bloc-cylindres", "Cylinder block", "engine"],
  engmount: ["Support moteur (silentbloc)", "Engine mount", "engine"],
  piston: ["Pistons (×4, opposés à plat)", "Pistons (×4, horizontally opposed)", "engine"],
  head: ["Culasse", "Cylinder head", "engine"],
  cam: ["Couvre-culasse", "Valve cover", "engine"],
  pulley: ["Poulie de vilebrequin", "Crankshaft pulley", "engine"],
  belt: ["Courroie d'accessoires", "Accessory (serpentine) belt", "engine"],
  timing: ["Couvercle de chaîne de distribution", "Timing chain cover", "engine"],
  pan: ["Carter d'huile", "Oil pan", "engine"],
  oilf: ["Filtre à huile", "Oil filter", "engine"],
  dip: ["Jauge d'huile", "Oil dipstick", "engine"],
  alt: ["Alternateur", "Alternator", "elec"],
  ac: ["Compresseur de climatisation", "A/C compressor", "cool"],
  starter: ["Démarreur", "Starter motor", "elec"],
  coil: ["Bobines d'allumage", "Ignition coils", "engine"],
  plenum: ["Collecteur d'admission", "Intake manifold", "air"],
  runner: ["Tubulures d'admission", "Intake runners", "air"],
  throttle: ["Boîtier papillon", "Throttle body", "air"],
  airbox: ["Boîtier de filtre à air", "Air filter box", "air"],
  snorkel: ["Conduit d'admission d'air", "Air intake duct", "air"],
  header: ["Collecteur d'échappement", "Exhaust manifold", "air"],
  cat: ["Convertisseur catalytique", "Catalytic converter", "air"],
  pipe: ["Tuyau d'échappement", "Exhaust pipe", "air"],
  reso: ["Silencieux intermédiaire", "Resonator", "air"],
  muffler: ["Silencieux arrière", "Rear muffler", "air"],
  tip: ["Embout d'échappement", "Exhaust tip", "air"],
  o2: ["Sonde lambda", "Oxygen sensor", "air"],
  rad: ["Radiateur", "Radiator", "cool"],
  cond: ["Condenseur de climatisation", "A/C condenser", "cool"],
  fan: ["Ventilateurs de refroidissement", "Cooling fans", "cool"],
  hose: ["Durites de liquide de refroidissement", "Coolant hoses", "cool"],
  tank: ["Vase d'expansion", "Coolant reservoir", "cool"],
  bell: ["Carter de convertisseur de couple", "Torque converter housing", "drive"],
  cvt: ["Boîte CVT Lineartronic", "Lineartronic CVT", "drive"],
  transfer: ["Embrayage de transfert (MP-T)", "Transfer clutch (MP-T)", "drive"],
  diffF: ["Différentiel avant", "Front differential", "drive"],
  shaft: ["Arbre de transmission", "Propeller shaft", "drive"],
  bearing: ["Palier central", "Centre support bearing", "drive"],
  ujoint: ["Joint de cardan", "Universal joint", "drive"],
  diffR: ["Différentiel arrière", "Rear differential", "drive"],
  axleF: ["Demi-arbre avant (cardan)", "Front CV axle", "drive"],
  axleR: ["Demi-arbre arrière", "Rear CV axle", "drive"],
  boot: ["Soufflet de cardan", "CV joint boot", "drive"],
  strut: ["Jambe MacPherson et ressort", "MacPherson strut and coil spring", "susp"],
  spring: ["Ressort hélicoïdal", "Coil spring", "susp"],
  mount: ["Coupelle d'amortisseur", "Strut top mount", "susp"],
  arm: ["Bras inférieur", "Lower control arm", "susp"],
  knuckle: ["Porte-moyeu", "Steering knuckle", "susp"],
  swayF: ["Barre stabilisatrice avant", "Front anti-roll bar", "susp"],
  swayR: ["Barre stabilisatrice arrière", "Rear anti-roll bar", "susp"],
  shock: ["Amortisseur et ressort arrière", "Rear shock and coil spring", "susp"],
  upper: ["Bras supérieur (double triangulation)", "Upper control arm (double wishbone)", "susp"],
  lower: ["Bras inférieur arrière", "Rear lower arm", "susp"],
  rack: ["Crémaillère de direction assistée électrique", "Electric power steering rack", "susp"],
  tie: ["Biellette de direction", "Tie rod", "susp"],
  column: ["Colonne de direction", "Steering column", "susp"],
  wheelS: ["Volant", "Steering wheel", "cabin"],
  disc: ["Disque de frein", "Brake disc (rotor)", "brake"],
  caliper: ["Étrier de frein", "Brake caliper", "brake"],
  booster: ["Servofrein", "Brake booster", "brake"],
  master: ["Maître-cylindre", "Brake master cylinder", "brake"],
  abs: ["Module ABS / VDC", "ABS / VDC module", "brake"],
  line: ["Conduites de frein et raccord", "Brake lines and junction", "brake"],
  tire: ["Pneu 205/55 R16", "Tire 205/55 R16", "wheel"],
  rim: ["Jante 16 po", "16 in wheel", "wheel"],
  hub: ["Moyeu et écrous de roue", "Hub and lug nuts", "wheel"],
  fuel: ["Réservoir d'essence 55 L (en selle)", "55 L saddle fuel tank", "elec"],
  pump: ["Pompe à essence", "Fuel pump", "elec"],
  filler: ["Goulotte de remplissage", "Fuel filler neck", "elec"],
  fline: ["Conduite d'essence", "Fuel line", "elec"],
  battery: ["Batterie 12 V", "12 V battery", "elec"],
  fuse: ["Boîte à fusibles", "Fuse box", "elec"],
  ecu: ["Calculateur moteur (ECU)", "Engine control unit (ECU)", "elec"],
  harness: ["Faisceau électrique", "Wiring harness", "elec"],
  seat: ["Siège avant", "Front seat", "cabin"],
  bench: ["Banquette arrière", "Rear bench seat", "cabin"],
  beam: ["Traverse de planche de bord", "Dashboard cross-car beam", "cabin"],
  pedal: ["Pédalier", "Pedal box", "cabin"],
  shifter: ["Levier de vitesses", "Gear selector", "cabin"],
  console: ["Console centrale", "Centre console", "cabin"],
  belt3: ["Enrouleur de ceinture", "Seat-belt retractor", "cabin"],
};

// ---------- Enregistreur : chaque élément dessiné garde sa forme vraie (ordre de peinture et audit) ----------
const R = A.recorder(P);
const used = new Set();
function rec(shape, id, owner) {
  return R.solid({ ...shape, name: R.nameFor(shape.name ?? id), ...(owner ? { owner } : {}) });
}
function put(id, ref, svg, shapes = [], { bias = 0, tag = "", owner } = {}) {
  if (!PARTS[id]) throw new Error("pièce inconnue " + id);
  used.add(id);
  const named = shapes.map((shape) => rec(shape, id, owner ?? shape.owner));
  R.put({ piece: id, at: ref, bias, svg, shapes: named, name: R.nameFor(`${id}.item`), tag });
  return named;
}
const planOf = ([x0, y0], [x1, y1], r) => ({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), d: Math.abs(y1 - y0), r });
// Boîte posée : coins (x0, y0, z0) et (x1, y1, z1)
function box(id, a, b, { tone = "hi", r = 0.6, steps = 3, bevel = 0.4, extra = "", inner = "", bias = 0, owner } = {}) {
  const plan = planOf(a, b, r);
  const z0 = Math.min(a[2], b[2]);
  const h = Math.abs(b[2] - a[2]);
  return put(id, [plan.x + plan.w / 2, plan.y + plan.d / 2, z0 + h / 2], S(k.slabOf(plan, z0, h, P, steps, bevel), { tone, inner: typeof inner === "function" ? inner(plan, z0, h) : inner }) + (typeof extra === "function" ? extra(plan, z0, h) : extra), [A.slab(plan, z0, h, {}, steps)], { bias, owner });
}
function cylV(id, cx, cy, r, z0, z1, { tone = "hi", extra = "", bias = 0, owner, seg = 24 } = {}) {
  return put(id, [cx, cy, (z0 + z1) / 2], S(k.cylinder(cx, cy, r, z0, z1 - z0, P, seg), { tone }) + extra, [A.cylinder(cx, cy, r, z0, z1 - z0)], { bias, owner });
}
function turned(id, F, profile, { tone = "hi", extra = "", inner = "", smooth, bias = 0, lit = false, owner } = {}) {
  const paths = G.solidOf(profile, F, P, smooth === undefined ? {} : { smooth });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  return put(id, G.add3(F.o, G.mul3(F.a, mid)), S(paths, { tone, lit, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra, [A.solid(F, profile)], { bias, owner });
}
const discAt = (id, F, s0, s1, r, opts = {}) => turned(id, F, [[s0, r], [s1, r]], opts);
function ringAt(id, F, s0, s1, rIn, rOut, { tone = "hi", extra = "", bias = 0, owner } = {}) {
  return put(id, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(G.ringBand(s0, s1, rIn, rOut, F, P), { tone }) + extra, [A.ring(F, s0, s1, rIn, rOut)], { bias, owner });
}
function prism(id, F, poly, s0, s1, { tone = "hi", extra = "", bias = 0, owner, ref } = {}) {
  const cu = poly.reduce((a, p) => a + p[0], 0) / poly.length;
  const cv = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const centre = G.add3(G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.mul3(F.u, cu)), G.mul3(F.v, cv));
  return put(id, ref ?? centre, S(G.prismOf(F, poly, s0, s1, P), { tone }) + extra, [A.prism(F, poly, s0, s1)], { bias, owner });
}
function slabRing(id, ring, z0, z1, { tone = "hi", extra = "", bias = 0, owner } = {}) {
  const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
  const cy = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  return put(id, [cx, cy, (z0 + z1) / 2], S(k.extrude(ring, z0, z1 - z0, P, { bevel: 0.3 }), { tone }) + extra, [A.extruded(ring, z0, z1 - z0)], { bias, owner });
}
const ball = (id, c, r, { tone = "hi", owner, bias = 0 } = {}) => put(id, c, S(G.sphereOf(c, r, P), { tone }), [A.ball(c, r)], { owner, bias });
// Tige pleine entre deux points (arbres, biellettes)
function rod(id, a, b, r, { tone = "hi", from = 0, to = 0, extra = "", owner, bias = 0 } = {}) {
  const L = G.len3(G.sub3(b, a));
  const F = G.frameAlong(a, G.unit3(G.sub3(b, a)));
  return turned(id, F, [[from, r], [L - to, r]], { tone, extra: typeof extra === "function" ? extra(F, L) : extra, owner, bias });
}
// Tuyaux et câbles : tracé réel (R.route) puis morceaux triables en profondeur
const ROUTES = [];
function route(id, name, points, r, { tone = "hi", bend = 2.6, maxLength = 10, rings, bias = 0, gaps = [], limp = false, ends = [true, true], touch, closed = false, raw = false } = {}) {
  used.add(id);
  const line = raw ? points : G.fillet(points, Math.max(r * bend, 2), 10, { P, tube: r });
  R.route(name, line, r, { limp, gaps, ends, touch, closed, piece: id });
  ROUTES.push(name);
  tubePieces(line, r, P, { maxLength, rings, gaps, spacing: Math.max(0.6, Math.min(1.6, r)) }).forEach((piece, index) =>
    R.put({ piece: id, at: piece.mid, bias, svg: tubeSvg(piece, { tone }), shapes: [A.tube(piece.points, piece.radii)], name: `${name}:${index}`, route: name, chunk: index }),
  );
  return line;
}
// Ressort vertical : brins arrière et avant séparés pour passer autour de la tige
function coilV(cx, cy, r, z0, z1, turns) {
  const back = [];
  const front = [];
  let run = null;
  let side = null;
  const n = Math.round(turns * 28);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * TAU;
    const p = [cx + r * Math.cos(a), cy + r * Math.sin(a), z0 + (z1 - z0) * t];
    const facing = Math.cos(a) * TOWARD[0] + Math.sin(a) * TOWARD[1] >= 0;
    if (facing !== side) {
      if (run) run.push(at(p));
      run = [at(p)];
      (facing ? front : back).push(run);
      side = facing;
    } else run.push(at(p));
  }
  const d = (runs) => runs.map((pts) => "M" + pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")).join("");
  return { back: d(back), front: d(front) };
}
const XF = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]); // prismes le long de x, profil (y, z)
const YF = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]); // prismes le long de y, profil (x, −z)
const seam = (plan, z, steps = 3) => Ln(k.sideSeam(plan, z, P, steps), { tone: "faint" });
const outline = (plan, z, steps = 3) => Ln(k.planOutline(plan, z, P, steps), { tone: "faint" });
const screws = (pts, size = 0.45) => Dots(pts.map(at), { size });

// ======================= CAISSE =======================
const FLOOR_Z = 22;
const FLOOR_TOP = 23.6;
for (const s of [-1, 1]) {
  box("floor", [-112, s * 13, FLOOR_Z], [103, s * 62, FLOOR_TOP], {
    tone: "lo",
    r: 2,
    bevel: 0,
    extra: (plan) => Ln([-60, -10, 50].map((x) => k.lineOnTop([x, plan.y], [x, plan.y + plan.d], FLOOR_TOP, P)).join(""), { tone: "faint" }),
  });
  box("sill", [-96, s * 62, 18], [104, s * 74, 32], { tone: "mid", r: 2, steps: 4, bevel: 0.8, inner: (plan) => seam(plan, 25, 4), extra: (plan) => screws([-80, -40, 0, 40, 80].map((x) => [x, plan.y + plan.d / 2, 32])) });
  // Remontée arrière du plancher (passage de l'arbre au centre)
  box("floor", [-114, s * 13, FLOOR_Z], [-112, s * 62, 44], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
  // Longerons avant, tablier, passages de roue et tourelles
  box("rail", [103, s * 42, 42], [214, s * 50, 52], { tone: "mid", r: 1.5, inner: (plan) => seam(plan, 47), extra: (plan) => screws([110, 190, 205].map((x) => [x, plan.y + 4, 52])) });
  box("firewall", [100, s * 15, FLOOR_TOP], [103, s * 62, 53.6], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
  box("apron", [126, s * 45, 52], [147, s * 47, 82], { tone: "lo", r: 0.3, steps: 2, bevel: 0 });
  box("tower", [126, s * 45, 82], [147, s * 66, 85], { tone: "mid", r: 3, steps: 4, bevel: 0.6, extra: screws([[-5, -4], [5, -4], [0, 5]].map(([dx, dy]) => [FA + dx, s * (58 + dy), 85]), 0.5) + Ln(k.ring(FA, s * 58, 4, 85, P, 20), { tone: "lo" }) });
  box("crash", [214, s * 42, 42], [222, s * 50, 52], { tone: "mid", r: 1, steps: 2, bevel: 0.3 });
  // Arrière : longerons, passages, tourelles, absorbeurs
  box("rail", [-205, s * 44, 38], [-114, s * 52, 44], { tone: "mid", r: 1.5, inner: (plan) => seam(plan, 41) });
  box("apron", [-142, s * 44, 44], [-116, s * 46, 74], { tone: "lo", r: 0.3, steps: 2, bevel: 0 });
  box("tower", [-142, s * 44, 74], [-116, s * 64, 77], { tone: "mid", r: 3, steps: 4, bevel: 0.6, extra: screws([[-4, -4], [4, -4], [0, 4]].map(([dx, dy]) => [-131 + dx, s * (58 + dy), 77]), 0.5) });
  box("crash", [-210, s * 44, 38], [-205, s * 52, 44], { tone: "mid", r: 1, steps: 2, bevel: 0.3 });
}
box("bumperF", [222, -66, 38], [226, 66, 52], { tone: "mid", r: 2, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 45, 4) });
box("bumperR", [-214, -56, 36], [-210, 56, 46], { tone: "mid", r: 2, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 41, 4) });
// Coffre et roue de secours
box("trunk", [-205, -52, 36.4], [-159, 52, 38], { tone: "lo", r: 4, steps: 4, bevel: 0, extra: (plan) => outline(k.insetPlan(plan, 4), 38, 4) });
{
  const F = G.frameOf([-182, 0, 38], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  discAt("spare", F, 0, 9, 21.5, { tone: "mid", extra: Ln(G.circleOf(F, 9, 17.5, P) + G.circleOf(F, 9, 13, P), { tone: "faint" }) + Dots(G.dotsOf(F, 9, 4, 5, P, { all: true }), { size: 0.45 }) });
}
// Berceau avant : traverse et pattes vers les longerons
box("crossF", [106, -50, 17], [114, 50, 21], { tone: "mid", r: 1.5, extra: screws([-30, -10, 10, 30].map((y) => [110, y, 21])) });
for (const s of [-1, 1]) box("crossF", [106, s * 42, 21], [114, s * 50, 42], { tone: "mid", r: 1, steps: 2 });
// Berceau arrière : deux poutres sous les longerons et une traverse arrière
for (const s of [-1, 1]) box("crossR", [-146, s * 40, 35], [-116, s * 48, 38], { tone: "mid", r: 1.5, extra: screws([-140, -122].map((x) => [x, s * 44, 38])) });
box("crossR", [-150, -44, 35], [-146, 44, 38], { tone: "mid", r: 1, steps: 2 });
// Support de radiateur
for (const s of [-1, 1]) box("radsup", [203, s * 42, 52], [210, s * 50, 70], { tone: "mid", r: 1, steps: 2 });
box("radsup", [203, -50, 70], [210, 50, 72], { tone: "mid", r: 1, steps: 2, extra: screws([-46, 46].map((y) => [206.5, y, 72])) });

// ======================= MOTEUR FB20 =======================
const BLOCK_TOP = 46;
box("block", [148, -21, 36], [188, 21, BLOCK_TOP], {
  tone: "hi",
  r: 2,
  steps: 4,
  bevel: 0.5,
  inner: (plan) => seam(plan, 41, 4),
  extra: Ln(CYL.map((c) => k.onTop([[c.x - BORE_R, c.side * 21], [c.x - BORE_R, c.side * 3], [c.x + BORE_R, c.side * 3], [c.x + BORE_R, c.side * 21]], BLOCK_TOP, P)).join(""), { tone: "lo" }),
});
box("block", [148, -21, BLOCK_TOP], [152.5, 21, 62], { tone: "hi", r: 0.8, steps: 2, bevel: 0.3 });
box("block", [177, -21, BLOCK_TOP], [188, 21, 62], { tone: "hi", r: 0.8, steps: 2, bevel: 0.3, extra: screws([[180, -17], [180, 17], [185, -17], [185, 17]].map(([x, y]) => [x, y, 62])) });
box("timing", [188, -18, 38], [191, 18, 61], { tone: "hi", r: 1, steps: 2, bevel: 0.3 });
// Culasse proche coupée à la hauteur du plan des pistons ; culasse éloignée entière avec son couvre-culasse
box("head", [150, 21, 38], [188, 32, 46], { tone: "hi", r: 1.5, inner: (plan) => seam(plan, 42), extra: Ln(CYL.filter((c) => c.side > 0).map((c) => k.onTop([[c.x - BORE_R, 21], [c.x - BORE_R, 24], [c.x - 1.5, 26.5], [c.x + 1.5, 26.5], [c.x + BORE_R, 24], [c.x + BORE_R, 21]], 46, P)).join(""), { tone: "lo" }) });
box("head", [150, -32, 38], [188, -21, 61], { tone: "hi", r: 1.5, inner: (plan) => seam(plan, 49.5) });
box("cam", [151, -36, 39.5], [187, -32, 59.5], { tone: "mid", r: 1.2, extra: screws([155, 169, 183].map((x) => [x, -34, 59.5])) });
for (const c of CYL.filter((c) => c.side < 0)) {
  const plan = { x: c.x - 2.5, y: -28, w: 5, d: 3, r: 0.8 };
  put("coil", [c.x, -26.5, 63.6], S(k.cylinder(c.x, -26.5, 2, 61, 3.6, P, 16), { tone: "mid" }) + S(k.slabOf(plan, 64.6, 1.6, P, 2), { tone: "mid" }), [A.cylinder(c.x, -26.5, 2, 61, 3.6), A.slab(plan, 64.6, 1.6, {}, 2)], { owner: `coil${c.n}` });
}
box("pan", [152, -17, 30], [184, 17, 36], { tone: "mid", r: 3, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 33, 4) });
cylV("oilf", 183, 0, 3.4, 62, 68.6, { tone: "mid", extra: k.fadedSvg(G.ribsOf(G.frameOf([183, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 63, 67.6, 3.4, 18, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
put("dip", [186, 18, 66], S(k.cylinder(186, 18, 0.5, 62, 8, P, 10), { tone: "mid" }) + S(k.cylinder(186, 18, 1.4, 70, 1.4, P, 12), { tone: "hi" }), [A.cylinder(186, 18, 0.5, 62, 8), A.cylinder(186, 18, 1.4, 70, 1.4)], { owner: "dip" });
// Supports moteur sur les longerons
box("engmount", [160, 32, 42], [168, 42, 48], { tone: "mid", r: 1, steps: 2, extra: screws([[162, 40], [166, 40]].map(([x, y]) => [x, y, 48])) });
box("engmount", [160, -42, 42], [168, -36, 48], { tone: "mid", r: 1, steps: 2 });
// Poulie de vilebrequin, accessoires et courroie (axes longitudinaux)
const AX = [1, 0, 0];
const fx = (x, y, z) => G.frameOf([x, y, z], AX, [0, 1, 0], [0, 0, 1]);
const PUL = fx(191, 0, 50);
turned("pulley", PUL, [[0, 7], [3, 7]], { tone: "hi", extra: Dots(G.dotsOf(PUL, 3, 3.6, 4, P, { all: true }), { size: 0.45 }) + Ln(G.circleOf(PUL, 3, 5.6, P), { tone: "lo" }) });
turned("alt", fx(178, 10, 67), [[0, 5], [12, 5]], { tone: "mid", extra: k.fadedSvg(G.ribsOf(fx(178, 10, 67), 1, 11, 5, 22, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
turned("alt", fx(190, 10, 67), [[0, 2.6], [3, 2.6]], { tone: "hi" });
turned("ac", fx(178, -10, 67), [[0, 5], [12, 5]], { tone: "mid", inner: G.arcOf(fx(178, -10, 67), 6, 5, P) });
turned("ac", fx(190, -10, 67), [[0, 4.6], [3, 4.6]], { tone: "hi" });
{
  // Courroie : boucle tangente autour des trois poulies, dans le plan x = 192.5
  const pul = [
    [0, 50, 7.45],
    [10, 67, 3.05],
    [-10, 67, 5.05],
  ];
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const [y, z, r] = pul[i];
    const prev = pul[(i + 2) % 3];
    const next = pul[(i + 1) % 3];
    const a0 = Math.atan2(z - prev[1], y - prev[0]);
    const a1 = Math.atan2(next[1] - z, next[0] - y);
    let from = a0 - Math.PI / 2;
    let to = a1 - Math.PI / 2;
    while (to < from) to += TAU;
    const n = Math.max(3, Math.round(((to - from) * r) / 1.2));
    for (let t = 0; t <= n; t++) {
      const a = from + ((to - from) * t) / n;
      pts.push([192.5, y + r * Math.cos(a), z + r * Math.sin(a)]);
    }
  }
  pts.push(pts[0]);
  route("belt", "belt", pts, 0.45, { tone: "hi", raw: true, closed: true, limp: true, ends: [false, false], touch: ["pulley", "alt", "ac"], maxLength: 2.5, bias: 2 });
}
box("starter", [142, 22, 39], [150, 30, 45], { tone: "mid", r: 2.5, steps: 4 });

// Pistons (éléments mobiles posés sur le plan de coupe du bloc)
const PISTONS = [];
CYL.forEach((c, index) => {
  const F = G.frameOf([c.x, 0, 50], [0, c.side, 0], [1, 0, 0], [0, 0, 1]);
  const theta0 = c.n <= 2 ? 0 : Math.PI;
  const y0 = pinOf(theta0);
  const svg = S(G.disc(y0 - 3, y0 + 2, BORE_R, F, P), { tone: "hi", lit: true }) + Ln([y0 + 1, y0].map((s) => G.arcOf(F, s, BORE_R, P)).join(""), { tone: "lo" });
  PISTONS.push({ n: c.n, side: c.side, y0 });
  used.add("piston");
  R.put({ piece: "piston", at: G.pointOf(F, y0, 0, 0), bias: 1, svg, shapes: [rec(A.disc(F, y0 - 3, y0 + 2, BORE_R), `piston${c.n}`)], name: `piston${c.n}`, tag: `data-piston="${index}"` });
});

// ======================= ADMISSION / ÉCHAPPEMENT =======================
box("plenum", [156, -31, 66.6], [180, -22, 74], { tone: "mid", r: 3, steps: 5, bevel: 0.6, extra: (plan) => outline(k.insetPlan(plan, 2), 74, 5) });
for (const x of [157.7, 167.1, 177.2]) cylV("runner", x, -26.5, 1.8, 61, 66.6, { tone: "mid", seg: 16 });
const THR = G.frameOf([172, -31, 70.3], [0, -1, 0], [1, 0, 0], [0, 0, 1]);
turned("throttle", THR, [[0, 3], [5, 3], [5, 2.6], [7, 2.6]], { tone: "hi", inner: G.arcOf(THR, 2.5, 3, P) });
box("airbox", [160, -58, 52], [182, -45, 76], { tone: "mid", r: 3, steps: 4, bevel: 0.6, inner: (plan) => seam(plan, 64, 4), extra: screws([[163, -55], [179, -55], [163, -48], [179, -48]].map(([x, y]) => [x, y, 76])) });
route("snorkel", "snorkel", [[172, -38, 70.3], [172, -45, 70.3]], 2.4, { tone: "mid", limp: true, rings: { pitch: 1.6, fade: [0.1, 0.55] } });
// Collecteurs d'échappement : chaque culasse descend vers le collecteur sous le moteur
box("header", [144, -18, 8], [156, -6, 16], { tone: "hi", r: 2, steps: 3, bevel: 0.5 });
const HEADERS = [
  { c: CYL[1], land: [153, -9], low: 26 },
  { c: CYL[3], land: [147, -9], low: 26 },
  { c: CYL[0], land: [153, -15], low: 22 },
  { c: CYL[2], land: [147, -15], low: 27 },
];
for (const h of HEADERS) {
  const y = h.c.side * 26.5;
  route("header", `header${h.c.n}`, [[h.c.x, y, 38], [h.c.x, y, h.low], [h.land[0], h.land[1], h.low], [h.land[0], h.land[1], 16]], 1.6, { tone: "hi", bend: 2.4 });
}
// Ligne : convertisseur, résonateur, silencieux arrière, embout
const EXY = -12;
const EXZ = 12;
{
  const CAT = [118, 100];
  const RESO = [10, -24];
  route("pipe", "exhaust", [[144, EXY, EXZ], [-140, EXY, EXZ], [-156, EXY, 25], [-168, EXY, 25]], 2.2, { tone: "hi", maxLength: 22, bend: 4, gaps: [[144 - CAT[0], 144 - CAT[1]], [144 - RESO[0], 144 - RESO[1]]] });
  const CF = G.frameOf([CAT[0], EXY, EXZ], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  turned("cat", CF, [[0, 2.4], [2, 2.4], [4, 4.6, 1], [14, 4.6, 1], [16, 2.4], [18, 2.4]], { tone: "hi", inner: [6, 12].map((s) => G.arcOf(CF, s, 4.6, P)).join(""), owner: "exhaust" });
  cylV("o2", 124, EXY, 0.9, EXZ + 2.15, EXZ + 6, { tone: "mid", seg: 12, owner: "exhaust" });
  const RF = G.frameOf([RESO[0], EXY, EXZ], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  turned("reso", RF, [[0, 2.4], [3, 4.2, 1], [31, 4.2, 1], [34, 2.4]], { tone: "hi", inner: G.arcOf(RF, 17, 4.2, P), owner: "exhaust" });
  box("muffler", [-186, -42, 20], [-168, -2, 30], { tone: "hi", r: 7, steps: 8, bevel: 0.8, inner: (plan) => seam(plan, 25, 8) });
  for (const y of [-34, -10]) cylV("muffler", -177, y, 0.8, 30, 36.4, { tone: "lo", seg: 10 });
  route("tip", "tip", [[-186, -30, 23], [-216, -30, 23]], 2.8, { tone: "hi", ends: [true, false] });
  ringAt("tip", G.frameOf([-216, -30, 23], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), 0, 1.2, 2.2, 3.2, { tone: "hi", owner: "tip" });
}

// ======================= REFROIDISSEMENT =======================
box("rad", [205, -34, 32], [208, 34, 68], { tone: "hi", r: 0.3, steps: 2, bevel: 0.2, extra: Ln(Array.from({ length: 21 }, (_, i) => k.segment([208, -32 + i * 3.2, 32], [208, -32 + i * 3.2, 68], P)).join(""), { tone: "faint" }) });
for (const s of [-1, 1]) box("rad", [204, s * 34, 30], [209, s * 38, 70], { tone: "mid", r: 0.5, steps: 2 });
box("cond", [209, -36, 34], [210.6, 36, 66], { tone: "mid", r: 0.3, steps: 2, bevel: 0, extra: Ln(Array.from({ length: 9 }, (_, i) => k.segment([210.6, -36, 36 + i * 3.5], [210.6, 36, 36 + i * 3.5], P)).join(""), { tone: "faint" }) });
box("fan", [203, -33, 34], [205, 33, 66], { tone: "mid", r: 1, steps: 2 });
for (const fy of [-16, 16]) {
  const F = fx(199.5, fy, 50);
  put("fan", G.pointOf(F, 2, 0, 0), S(G.ringBand(0, 3.5, 14.5, 15.5, F, P), { tone: "mid" }) + S(G.disc(0.5, 3.5, 3.5, F, P), { tone: "hi" }) + Ln(G.spokesOf(F, 1.7, 3.5, 14.5, 7, P, { sweep: 0.5 }), { tone: "lo" }), [A.ring(F, 0, 3.5, 14.5, 15.5), A.disc(F, 0.5, 3.5, 3.5), A.disc(F, 1.5, 1.9, 14.5)], { owner: `fan${fy}` });
}
route("hose", "hoseUp", [[204, 36, 48], [195, 36, 48], [195, 26.5, 42], [188, 26.5, 42]], 1.8, { tone: "mid", limp: true, bend: 2.2, rings: { pitch: 2.2, fade: [0.1, 0.55] } });
route("hose", "hoseLo", [[204, -36, 40], [195, -36, 40], [195, -26.5, 44], [188, -26.5, 44]], 1.8, { tone: "mid", limp: true, bend: 2.2, rings: { pitch: 2.2, fade: [0.1, 0.55] } });
box("tank", [190, -54, 52], [202, -46, 62], { tone: "hi", r: 2.5, steps: 4, bevel: 0.6, inner: (plan) => seam(plan, 56, 4) });
cylV("tank", 198, -50, 1.6, 62, 63.6, { tone: "mid", seg: 14 });

// ======================= TRANSMISSION =======================
const CVTF = fx(78, 0, 50);
turned("transfer", CVTF, [[0, 4.6], [4, 4.6], [5, 6.5], [14, 6.5]], { tone: "hi", inner: G.arcOf(CVTF, 9, 6.5, P) });
turned("cvt", CVTF, [[14, 11], [18, 13.5, 1], [40, 14, 1], [63, 13.5]], { tone: "hi", inner: [24, 34, 44].map((s) => G.arcOf(CVTF, s, 14, P)).join(""), extra: k.fadedSvg(G.ribsOf(CVTF, 18, 24, 13.7, 26, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
turned("bell", CVTF, [[63, 13.5], [64.5, 16], [70, 17.5, 1], [70, 18.2]], { tone: "hi", extra: Dots(G.dotsOf(CVTF, 70, 17, 14, P, { fade: [0.04, 0.42] }), { size: 0.45 }) });
const DFF = G.frameOf([FA, -10, WZ], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
turned("diffF", DFF, [[0, 3], [2, 4.4, 1], [18, 4.4, 1], [20, 3]], { tone: "hi", inner: G.arcOf(DFF, 10, 4.4, P) });
// Arbre de transmission : sortie de transfert → palier central → différentiel arrière
const UJ0 = [75, 0, 50];
const UJ1 = [-104, 0, WZ];
ball("ujoint", UJ0, 3);
ball("ujoint", UJ1, 3);
{
  const L = G.len3(G.sub3(UJ1, UJ0));
  const F = G.frameAlong(UJ0, G.unit3(G.sub3(UJ1, UJ0)));
  const B = L * 0.53;
  turned("shaft", F, [[3, 2.4], [B - 2, 2.4]], { tone: "hi" });
  discAt("bearing", F, B - 2, B + 2, 4.6, { tone: "mid", inner: G.arcOf(F, B, 4.6, P) });
  turned("shaft", F, [[B + 2, 2.4], [L - 3, 2.4]], { tone: "hi" });
}
const DRF = G.frameOf([-107, 0, WZ], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
turned("diffR", DRF, [[0, 3.4], [4, 3.4], [4, 5], [10, 5], [13, 9, 1], [21, 10, 1], [29, 9, 1], [32, 7], [39, 7]], { tone: "hi", inner: G.arcOf(DRF, 21, 10, P), extra: Dots(G.dotsOf(DRF, 39, 5.5, 8, P, { fade: [0.04, 0.42] }), { size: 0.45 }) });
// Demi-arbres avec soufflets, du différentiel au porte-moyeu
const BOOT = [[-3, 1.6], [-2, 3.2, 1], [0, 2.4, 1], [2, 3.2, 1], [3, 1.6]];
for (const s of [-1, 1]) {
  for (const [x, axle] of [[FA, "axleF"], [RA, "axleR"]]) {
    const F = G.frameOf([x, 0, WZ], [0, s, 0], [1, 0, 0], [0, 0, 1]);
    for (const [a0, a1] of [[10, 12], [18, 46], [52, 54]]) turned(axle, F, [[a0, 1.3], [a1, 1.3]], { tone: "hi", owner: `${axle}${s}` });
    for (const yb of [15, 49]) turned("boot", G.frameOf([x, s * yb, WZ], [0, s, 0], [1, 0, 0], [0, 0, 1]), BOOT, { tone: "mid", owner: `${axle}${s}` });
  }
}

// ======================= ROUES, FREINS, PORTE-MOYEUX =======================
const SPIN = 12;
const RIM_FACE = 9.05;
const NEAR = [];
function tireProfile() {
  return [[-HALF, TIRE.rim], [-HALF, TIRE.radius - 3, 1], [-HALF + 2, TIRE.radius - 0.6, 1], [-HALF + 5, TIRE.radius, 1], [HALF - 5, TIRE.radius, 1], [HALF - 2, TIRE.radius - 0.6, 1], [HALF, TIRE.radius - 3, 1], [HALF, TIRE.rim]];
}
function windowsAt(F, s, phase) {
  const out = [];
  for (let i = 0; i < 5; i++) {
    const a0 = phase + (i / 5) * TAU + 0.16;
    const a1 = phase + ((i + 1) / 5) * TAU - 0.16;
    const pts = [];
    for (let t = 0; t <= 8; t++) pts.push(at(G.pointOf(F, s, 16.5, a0 + ((a1 - a0) * t) / 8)));
    for (let t = 8; t >= 0; t--) pts.push(at(G.pointOf(F, s, 7.5, a0 + 0.12 + ((a1 - a0 - 0.24) * t) / 8)));
    out.push(k.pathOf(pts, true));
  }
  return out.join("");
}
// Pneu : la moitié tournée vers le regard passe devant tout ce qui est dans l'alésage, l'autre derrière.
function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up = [];
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
let CLIPS = 0;
function tireHalves(F, centre, prof, svg, owner) {
  const Vd = V;
  const c = G.unit3(G.sub3(Vd, G.mul3(F.a, G.dot3(Vd, F.a))));
  const w = G.cross3(F.a, c);
  const phiC = Math.atan2(G.dot3(c, F.v), G.dot3(c, F.u));
  const ex = 0.35;
  const mer = [[-HALF - ex, TIRE.rim - ex], [-HALF - ex, TIRE.radius - 3], [-HALF + 2, TIRE.radius - 0.6 + ex], [-HALF + 5, TIRE.radius + ex], [HALF - 5, TIRE.radius + ex], [HALF - 2, TIRE.radius - 0.6 + ex], [HALF + ex, TIRE.radius - 3], [HALF + ex, TIRE.rim - ex]];
  const N = 40;
  const polys = [];
  for (let j = 0; j < N; j++) {
    const a0 = phiC - Math.PI / 2 + (j / N) * Math.PI;
    const a1 = phiC - Math.PI / 2 + ((j + 1) / N) * Math.PI;
    polys.push(k.pathOf(hull([a0, a1].flatMap((ang) => mer.map(([t, r]) => at(G.pointOf(F, t, r, ang))))), true));
  }
  const id = `tclip${CLIPS++}`;
  const big = 60;
  const cutBack = A.orientedBox(G.sub3(F.o, G.mul3(c, big)), [c, w, F.a], [big, big, big]);
  const cutFront = A.orientedBox(G.add3(F.o, G.mul3(c, big)), [c, w, F.a], [big, big, big]);
  used.add("tire");
  R.put({ piece: "tire", at: G.sub3(centre, G.mul3(c, 10)), svg, shapes: [rec(A.lathe(F, prof, { ground: true, cut: cutFront }), "tire.back", owner)], name: R.nameFor("tire.back.item") });
  R.put({ piece: "tire", at: G.add3(centre, G.mul3(c, 10)), svg: `<clipPath id="${id}">${polys.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${svg}</g>`, shapes: [rec(A.lathe(F, prof, { ground: true, cut: cutBack }), "tire.front", owner)], name: R.nameFor("tire.front.item") });
}
const arcPoly = (r0, r1, a0, a1, n = 8) => {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([r1 * Math.cos(a0 + ((a1 - a0) * i) / n), r1 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
  for (let i = n; i >= 0; i--) pts.push([r0 * Math.cos(a0 + ((a1 - a0) * i) / n), r0 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
  return pts;
};
for (const [x, s, rear] of [[FA, 1, false], [RA, 1, true], [FA, -1, false], [RA, -1, true]]) {
  const T = rear ? TRR : TF;
  const cy = s * T;
  const own = `wheel${rear ? "R" : "F"}${s}`;
  const F = G.frameOf([x, cy, WZ], [0, s, 0], [1, 0, 0], [0, 0, 1]);
  const prof = tireProfile();
  const tread = k.fadedSvg(G.ribsOf(F, -HALF + 5, HALF - 5, TIRE.radius, 64, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" });
  tireHalves(F, [x, cy, WZ], prof, S(G.lathe(prof, F, P, { smooth: true }), { tone: "hi", inner: Ln(G.arcOf(F, 0, TIRE.radius, P), { tone: "faint" }) }) + tread, `tire${rear ? "R" : "F"}${s}`);
  if (s > 0) {
    const frames = [];
    for (let f = 0; f < SPIN; f++) {
      const phase = (f / SPIN) * (TAU / 5);
      frames.push(`<g data-frame="${f}"${f ? ' style="display:none"' : ""}><path class="iso-shade" data-shade="0" d="${windowsAt(F, RIM_FACE, phase)}"/>${Ln(windowsAt(F, RIM_FACE, phase), { tone: "lo" })}${Dots(G.dotsOf(F, RIM_FACE + 0.8, 4.2, 5, P, { all: true, phase: phase + TAU / 10 }), { size: 0.6, tone: "hi" })}</g>`);
    }
    const rim = S(G.disc(RIM_FACE - 1, RIM_FACE, TIRE.rim, F, P), { tone: "hi", inner: Ln(G.circleOf(F, RIM_FACE, TIRE.rim - 2.4, P), { tone: "lo" }) });
    put("rim", G.pointOf(F, RIM_FACE, 0, 0), rim, [A.disc(F, RIM_FACE - 1, RIM_FACE, TIRE.rim)], { owner: own, bias: 0.5 });
    const cap = S(G.disc(RIM_FACE, RIM_FACE + 0.8, 6, F, P), { tone: "mid" }) + S(G.disc(RIM_FACE + 0.8, RIM_FACE + 1.4, 2.4, F, P), { tone: "hi" });
    put("hub", G.pointOf(F, RIM_FACE + 1, 0, 0), `<g data-spin="${NEAR.length}">${frames.join("")}</g>${cap}`, [A.disc(F, RIM_FACE, RIM_FACE + 0.8, 6), A.disc(F, RIM_FACE + 0.8, RIM_FACE + 1.4, 2.4), A.disc(F, RIM_FACE, RIM_FACE + 0.05, 16.5)], { owner: own, bias: 1 });
    NEAR.push({ x, rear });
  } else {
    discAt("rim", F, RIM_FACE - 1, RIM_FACE, TIRE.rim, { tone: "mid", extra: Ln(G.circleOf(F, RIM_FACE - 1, 6.5, P), { tone: "lo" }), owner: own });
  }
  // Moyeu, disque, bride, étrier
  discAt("hub", F, 2, RIM_FACE - 1, 6.5, { tone: "mid", owner: own });
  const dr = rear ? 13.3 : 13.85; // disques 266 / 277 mm
  const d0 = rear ? 1 : -0.4;
  put("disc", G.pointOf(F, (d0 + 2) / 2, 0, 0), S(G.disc(d0, 2, dr, F, P), { tone: "hi", inner: Ln(G.circleOf(F, d0, dr - 3.6, P), { tone: "lo" }) }) + (rear ? "" : Ln(G.spokesOf(F, d0, dr - 3.2, dr - 0.6, 36, P), { tone: "faint" })), [A.disc(F, d0, 2, dr)], { owner: own });
  discAt("hub", F, -4, d0, 4.5, { tone: "mid", owner: own, extra: Dots(G.dotsOf(F, d0, 3.2, 5, P, { all: true }), { size: 0.45, tone: "hi" }) });
  const a = Math.PI * (125 / 180);
  const half = 4.5 / 15;
  prism("caliper", F, arcPoly(dr + 0.08, dr + 2.8, a - half, a + half), -1.8, 3.4, { tone: "hi", bias: 0.5 });
  // Porte-moyeu
  if (rear) box("knuckle", [RA - 6, s * 54, FLOOR_TOP], [RA + 6, s * (T - 4), 41.6], { tone: "mid", r: 1.5 });
  else box("knuckle", [FA - 4, s * 54, FLOOR_TOP], [FA + 4, s * (T - 4), 41.6], { tone: "mid", r: 1.5 });
}

// ======================= SUSPENSION ET DIRECTION =======================
for (const s of [-1, 1]) {
  // Avant : jambe MacPherson (corps, coupelle basse, ressort, tige) sur le porte-moyeu
  const sx = FA;
  const sy = s * 58;
  const c = coilV(sx, sy, 6.2, 60.2, 77.8, 5.5);
  put("strut", [sx, sy, 60], S(k.cylinder(sx, sy, 3, 41.6, 16.4, P, 20), { tone: "hi" }) + S(k.cylinder(sx, sy, 7, 58, 2, P, 28), { tone: "mid" }) + Ln(c.back, { tone: "lo" }) + S(k.cylinder(sx, sy, 1.2, 60, 18, P, 12), { tone: "hi" }) + Ln(c.front, { tone: "hi" }), [A.cylinder(sx, sy, 3, 41.6, 16.4), A.cylinder(sx, sy, 7, 58, 2), A.cylinder(sx, sy, 6.4, 60, 18)], { owner: `strut${s}` });
  put("mount", [sx, sy, 80], S(k.cylinder(sx, sy, 7, 78, 2, P, 28), { tone: "mid" }) + S(k.cylinder(sx, sy, 5, 80, 2, P, 24), { tone: "mid" }), [A.cylinder(sx, sy, 7, 78, 2), A.cylinder(sx, sy, 5, 80, 2)], { owner: `strut${s}` });
  // Bras inférieur triangulé du berceau au porte-moyeu
  const arm = [[106.5, 16], [113.5, 16], [140, 57], [133, 57]].map(([px, py]) => [px, s * py]);
  slabRing("arm", s > 0 ? arm : arm.slice().reverse(), 21, FLOOR_TOP, { tone: "mid" });
  // Arrière : amortisseur et ressort, bras inférieurs, bras supérieur
  const rx = -131;
  const ry = s * 58;
  const rc = coilV(rx, ry, 6, 58, 72, 5);
  put("shock", [rx, ry, 56], S(k.cylinder(rx, ry, 2.4, 41.6, 14.4, P, 18), { tone: "hi" }) + S(k.cylinder(rx, ry, 6, 56, 2, P, 24), { tone: "mid" }) + Ln(rc.back, { tone: "lo" }) + S(k.cylinder(rx, ry, 1, 58, 14, P, 10), { tone: "hi" }) + Ln(rc.front, { tone: "hi" }) + S(k.cylinder(rx, ry, 6, 72, 2, P, 24), { tone: "mid" }), [A.cylinder(rx, ry, 2.4, 41.6, 14.4), A.cylinder(rx, ry, 6, 56, 2), A.cylinder(rx, ry, 6, 58, 14), A.cylinder(rx, ry, 6, 72, 2)], { owner: `shock${s}` });
  for (const [x0, x1] of [[-134, -131.6], [-124.4, -122]]) box("lower", [x0, s * 42, 30], [x1, s * 54, 35], { tone: "mid", r: 0.6, steps: 2 });
  box("upper", [-126, s * 52, 41.6], [-122, s * 58.5, 44], { tone: "mid", r: 0.6, steps: 2 });
}
// Direction : crémaillère, soufflets, biellettes, pignon, arbre intermédiaire, colonne, volant
{
  const F = G.frameOf([119, -40, 28], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  turned("rack", F, [[0, 2.2], [62, 2.2], [62, 4], [74, 4], [74, 2.2], [80, 2.2]], { tone: "hi", inner: G.arcOf(F, 68, 4, P) });
  cylV("rack", 119, 28, 1.6, 32, 36, { tone: "mid", seg: 14 });
  ball("rack", [119, 28, 37.6], 1.6, { tone: "mid" });
  for (const s of [-1, 1]) {
    turned("boot", G.frameOf([119, s * 40, 28], [0, s, 0], [1, 0, 0], [0, 0, 1]), [[0, 2.2], [1, 3, 1], [3, 2.4, 1], [5, 3, 1], [6, 2.2]], { tone: "mid" });
    const end = [130.9, s * 58, 30];
    rod("tie", [119, s * 46, 28], end, 0.9, { from: 0.9, to: 1.6 });
    ball("tie", end, 1.6);
  }
  // Colonne : volant → cardan au tablier (passe-cloison) → arbre intermédiaire → pignon
  const GA = [98.4, 34, 44];
  const GB = [104.6, 34, 44];
  ball("column", GA, 1.6, { tone: "mid" });
  ball("column", GB, 1.6, { tone: "mid" });
  rod("column", GB, [119, 28, 37.6], 1.1, { from: 1.6, to: 1.6 });
  const HUB = [62, 34, 74];
  const axis = G.unit3(G.sub3(GA, HUB));
  const SW = G.frameAlong(HUB, axis);
  const L = G.len3(G.sub3(GA, HUB));
  turned("column", SW, [[1.6, 1.3], [L - 1.6, 1.3]], { tone: "hi" });
  const spokes = [0, 1, 2].map((i) => [[1.6, 6.5], [1.2, 15]].map(([sa, r]) => G.pointOf(SW, sa, r, Math.PI / 2 + (i * TAU) / 3)));
  put("wheelS", HUB, S(G.ringBand(-1.2, 1.2, 15, 18, SW, P), { tone: "hi" }) + Ln(spokes.map(([p0, p1]) => k.pathOf([at(p0), at(p1)])).join(""), { tone: "hi" }) + S(G.disc(-1.6, 1.6, 6.5, SW, P), { tone: "mid" }), [A.ring(SW, -1.2, 1.2, 15, 18), A.disc(SW, -1.6, 1.6, 6.5), ...spokes.map((pts) => A.tube(pts, 0.8))], { owner: "wheelS" });
}

// ======================= FREINS (hydraulique) =======================
{
  const BF = fx(103, 34, 60);
  turned("booster", BF, [[0, 9], [1.5, 11, 1], [7, 11, 1], [9, 8]], { tone: "hi", inner: G.arcOf(BF, 4.3, 11, P), extra: Dots(G.dotsOf(BF, 9, 5.5, 4, P, { all: true }), { size: 0.45 }) });
  turned("master", fx(112, 34, 60), [[0, 3], [11, 3]], { tone: "hi" });
  box("master", [113, 31, 63], [121, 37, 68], { tone: "mid", r: 1.5, extra: S(k.cylinder(117, 34, 1.6, 68, 1.4, P, 12), { tone: "mid" }) });
  box("abs", [108, -48, 52], [118, -38, 60], { tone: "mid", r: 1.5, extra: Dots([[110, -46], [116, -46], [110, -40], [116, -40]].map(([x, y]) => at([x, y, 60])), { size: 0.5, tone: "hi" }) });
  route("line", "brake1", [[123, 34, 60], [126.5, 34, 60], [126.5, 34, 66], [126.5, -43, 66], [116, -43, 66], [116, -43, 60]], 0.45, { tone: "mid", limp: true, bend: 5, maxLength: 30 });
  route("line", "brake2", [[108, -43, 56], [96, -43, 56], [96, -68, 56], [96, -68, 34], [-88, -68, 34]], 0.45, { tone: "mid", limp: true, bend: 6, maxLength: 30 });
  box("line", [-94, -72, 32], [-88, -64, 36], { tone: "mid", r: 1, steps: 2, extra: screws([[-91, -68, 36]]) });
}

// ======================= CARBURANT ET ÉLECTRICITÉ =======================
for (const s of [-1, 1]) {
  box("fuel", [-110, s * 14, FLOOR_TOP], [-74, s * 58, 39.6], { tone: "hi", r: 7, steps: 6, bevel: 0.8, inner: (plan) => seam(plan, 31.6, 6), extra: (plan) => outline(k.insetPlan(plan, 5), 39.6, 6) });
}
box("fuel", [-108, -18, 39.6], [-80, 18, 44.6], { tone: "hi", r: 4, steps: 4, bevel: 0.6 });
cylV("pump", -94, 36, 5, 39.6, 41.6, { tone: "mid", seg: 28, extra: Dots(G.dotsOf(G.frameOf([-94, 36, 41.6], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 4, 6, P, { all: true }), { size: 0.45 }) });
route("filler", "filler", [[-86, 52, 39.6], [-86, 52, 52]], 2.4, { tone: "mid", ends: [true, false], rings: { pitch: 1.4, fade: [0.1, 0.55] } });
discAt("filler", G.frameOf([-86, 52, 52], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 1.6, 3.4, { tone: "hi", owner: "filler" });
route("fline", "fuelLine", [[-94, 36, 41.6], [-94, 36, 47], [-76, 36, 47], [-76, 10, 47], [-76, 10, 18], [105, 10, 18], [105, 19, 18], [105, 19, 30]], 0.55, { tone: "mid", limp: true, bend: 6, maxLength: 8 });
box("fline", [103, 16, 30], [107, 22, 36], { tone: "mid", r: 1, steps: 2 });
box("battery", [185, 45, 52], [202, 59, 53.5], { tone: "mid", r: 1, steps: 2 });
box("battery", [186, 46, 53.5], [201, 58, 68.5], { tone: "hi", r: 1.5, steps: 3, bevel: 0.6, inner: (plan) => seam(plan, 65), extra: S(k.cylinder(198, 52, 1.4, 68.5, 1.6, P, 14), { tone: "mid" }) + Ln(k.planOutline({ x: 191, y: 48, w: 5, d: 4, r: 0.6 }, 68.5, P, 2), { tone: "faint" }) });
cylV("battery", 189, 52, 1.4, 68.5, 70.1, { tone: "mid", seg: 14 });
box("fuse", [150, 48, 52], [164, 58, 60], { tone: "mid", r: 2, extra: (plan) => outline(k.insetPlan(plan, 2), 60) + screws([[153, 51, 60], [161, 51, 60]]) });
box("ecu", [84, -3, 74.2], [96, 11, 77.2], { tone: "mid", r: 1, steps: 2, bevel: 0.4, extra: Ln(Array.from({ length: 5 }, (_, i) => k.lineOnTop([84, -1 + i * 2.5], [96, -1 + i * 2.5], 77.2, P)).join(""), { tone: "faint" }) });
route("harness", "harness", [[156, 49.8, 60], [156, 49.8, 75.7], [116, 49.8, 75.7], [116, 4, 75.7], [96, 4, 75.7]], 0.75, { tone: "lo", limp: true, bend: 5, maxLength: 30, rings: { pitch: 1.2, fade: [0.1, 0.55] } });
route("harness", "batCable", [[189, 52, 70.1], [189, 52, 80], [148.5, 52, 80], [148.5, 26, 80], [148.5, 26, 45]], 0.6, { tone: "lo", limp: true, bend: 6, maxLength: 30 });

// ======================= HABITACLE =======================
turned("beam", G.frameOf([86, -62, 72], [0, 1, 0], [1, 0, 0], [0, 0, 1]), [[0, 2.2], [124, 2.2]], { tone: "mid" });
for (const s of [-1, 1]) box("beam", [83, s * 62, 32], [89, s * 66, 76], { tone: "mid", r: 1, steps: 2 });
box("pedal", [97, 26, 50], [100, 44, 60], { tone: "mid", r: 1, steps: 2 });
for (const py of [38, 30]) {
  box("pedal", [88, py - 1.2, 50], [97, py + 1.2, 52], { tone: "mid", r: 0.4, steps: 2 });
  box("pedal", [88, py - 1.2, 31], [89.2, py + 1.2, 50], { tone: "mid", r: 0.4, steps: 2 });
  box("pedal", [86.4, py - (py > 34 ? 3 : 2), 30], [89.2, py + (py > 34 ? 3 : 2), 31], { tone: "hi", r: 0.6, steps: 2 });
}
function seat(id, x0, y0, wid) {
  box(id, [x0 + 2, y0 + 6, FLOOR_TOP], [x0 + 48, y0 + wid - 6, FLOOR_TOP + 8], { tone: "lo", r: 2, steps: 2, bevel: 0 });
  box(id, [x0, y0, FLOOR_TOP + 8], [x0 + 50, y0 + wid, FLOOR_TOP + 16], { tone: "mid", r: 6, steps: 6, bevel: 1, extra: (plan) => outline(k.insetPlan(plan, 6), FLOOR_TOP + 16, 6) });
  const zb = FLOOR_TOP + 16;
  const zt = zb + 44;
  const lean = 12.3;
  prism(id, YF, [[x0 + 2, -zb], [x0 + 10, -zb], [x0 + 10 - lean, -zt], [x0 + 2 - lean, -zt]], y0 + 1, y0 + wid - 1, { tone: "mid" });
  const hx = x0 + 2 - lean;
  prism(id, YF, [[hx - 1, -(zt + 2)], [hx + 7, -(zt + 2)], [hx + 6, -(zt + 10)], [hx, -(zt + 10)]], y0 + wid / 2 - 9, y0 + wid / 2 + 9, { tone: "mid" });
  for (const dy of [-5, 5]) {
    const p0 = [hx + 4, y0 + wid / 2 + dy, zt];
    const p1 = [hx + 3.8, y0 + wid / 2 + dy, zt + 2];
    put(id, p0, Ln(k.pathOf([at(p0), at(p1)]), { tone: "mid" }), [A.tube([p0, p1], 0.5)]);
  }
}
seat("seat", 28, 14, 42);
seat("seat", 28, -56, 42);
// Banquette 60/40 : dossiers rabattus à plat sur l'assise
for (const [ya, yb] of [[-58, -13], [13, 58]]) {
  box("bench", [-70, ya + 4, FLOOR_TOP], [-30, yb - 4, FLOOR_TOP + 8], { tone: "lo", r: 2, steps: 2, bevel: 0 });
  box("bench", [-72, ya, FLOOR_TOP + 8], [-28, yb, FLOOR_TOP + 16], { tone: "mid", r: 6, steps: 6, bevel: 1 });
  box("bench", [-70, ya + 0.5, FLOOR_TOP + 16], [-30, yb - 0.5, FLOOR_TOP + 22], { tone: "mid", r: 5, steps: 5, bevel: 1, extra: (plan) => outline(k.insetPlan(plan, 5), FLOOR_TOP + 22, 5) });
}
for (const s of [-1, 1]) box("belt3", [16, s * 57, FLOOR_TOP], [21, s * 61, FLOOR_TOP + 7], { tone: "mid", r: 1, steps: 2 });


// ---------- Ordre de peinture mesuré, puis rendu ----------
console.time("settle");
A.settle(R, P);
console.timeEnd("settle");
R.items.sort((a, b) => a.key - b.key);
const groups = R.items.map((item) => `<g class="it" data-p="${item.piece}"${item.tag ? " " + item.tag : ""}>${item.svg}</g>`);

const footprint = { x: -200, y: -80, w: 410, d: 160, r: 30 };
const halo = `<path class="iso-halo" d="${k.haloOf(footprint, -2, 2, P)}"/>`;
const ground = Ln(k.planOutline(footprint, 0, P, 10), { tone: "faint" });

const LABEL =
  "Châssis roulant d'une Subaru Impreza 2013 2.0i berline vu de trois quarts avant gauche : moteur boxer FB20 avec les pistons visibles en coupe, boîte CVT Lineartronic, transmission intégrale symétrique, suspensions MacPherson et double triangulation, freins à disque, échappement, réservoir en selle, sièges et planche de bord.";
const svg = k.figureSvg({ width: W, height: H, label: LABEL, body: [halo, ground, `<g class="car">${groups.join("")}</g>`] });

// Légende : toutes les pièces dessinées, groupées par système, en français et en anglais
let n = 0;
const legend = Object.entries(SYSTEMS)
  .map(([sys, [fr, en]]) => {
    const list = Object.entries(PARTS).filter(([id, p]) => p[2] === sys && used.has(id));
    if (!list.length) return "";
    return `<section class="sb-sys"><h3>${fr} <span>· ${en}</span></h3><ol>${list.map(([id, p]) => `<li><button type="button" data-part="${id}"><span class="sb-n">${String(++n).padStart(2, "0")}</span><span class="sb-fr">${p[0]}</span><span class="sb-en">${p[1]}</span></button></li>`).join("")}</ol></section>`;
  })
  .join("");

const DATA = {
  P,
  parts: Object.fromEntries(Object.entries(PARTS).filter(([id]) => used.has(id)).map(([id, p]) => [id, [p[0], p[1], SYSTEMS[p[2]][0], SYSTEMS[p[2]][1]]])),
  pistons: PISTONS,
  engine: ENGINE,
  drive: DRIVE,
  tire: TIRE,
  spin: SPIN,
  near: NEAR.length,
};

const CSS = readFileSync(join(HERE, "impreza.css"), "utf8");
const LIVE = readFileSync(join(HERE, "live.js"), "utf8").replace("__DATA__", JSON.stringify(DATA)).replace("__PIN__", pinOf.toString()).replace("__DRIVE__", (await import("./model.mjs")).drive.toString());
const corners = `<div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="fig">Fig 1</span><span class="iso-plate-corner" data-corner="title">Subaru Impreza 2013 · 2.0i berline</span><span class="iso-plate-corner" data-corner="hint">Survolez une pièce · ←/→ accélérateur</span><span class="iso-plate-corner" data-corner="readout" data-readout>750 tr/min · 0 km/h</span></div>`;
const controls = `<div class="sb-controls"><label class="sb-throttle"><span>Accélérateur · Throttle</span><input type="range" min="0" max="100" value="0" data-throttle aria-label="Accélérateur"></label><div class="sb-part" data-name aria-live="polite"><span class="sb-part-fr">Survolez une pièce</span><span class="sb-part-en">Hover a part</span></div></div>`;
const stage = `<div class="sb-stage" tabindex="0" aria-label="${LABEL}">${svg}</div>`;
const caption = `Subaru Impreza 2013 2.0i berline (${CAR.length * 10} mm, empattement ${CAR.wheelbase * 10} mm, voies ${CAR.trackFront * 10}/${CAR.trackRear * 10} mm, environ ${CAR.curbKg.toLocaleString("fr-CA")} kg). Le moteur ${ENGINE.code} est un 4 cylindres à plat de ${ENGINE.cc} cm³ (alésage 84 × course 90 mm, ${ENGINE.hp} ch à ${ENGINE.hpRpm} tr/min, ${ENGINE.torqueNm} N·m à ${ENGINE.torqueRpm} tr/min) monté en long, derrière lui la CVT Lineartronic (${DRIVE.cvtLow}–${DRIVE.cvtHigh}, pont ${DRIVE.finalDrive}) et l'embrayage de transfert qui envoie le couple vers l'arbre et le pont arrière, environ ${DRIVE.split} à vitesse stabilisée. Les pistons opposés se déplacent en miroir, au ralenti 40× ; la vitesse affichée vient du régime, du rapport CVT et du pneu ${TIRE.size}. Caisse, vitres et panneaux retirés ; le tablier est coupé à mi-hauteur.`;
const body = `<figure class="iso-figure sb"><div class="iso-plate">${corners}${stage}${controls}</div><figcaption class="iso-legend"><div class="sb-legend">${legend}</div><span class="iso-caption">${caption}</span></figcaption></figure>`;
const page = k.pageHtml({ title: "Subaru Impreza 2013 · anatomie", theme: THEME, body: `<style>${CSS}</style>${body}`, script: kitScript() + LIVE, width: 1240 });
const name = THEME === "light" ? "impreza-2013-light.html" : "impreza-2013.html";
writeFileSync(join(HERE, name), page);
console.log("wrote", name, `${(page.length / 1024).toFixed(0)} KB`, `${R.items.length} items`, `${used.size} pièces nommées`);
A.auditOrExit(R, P);
