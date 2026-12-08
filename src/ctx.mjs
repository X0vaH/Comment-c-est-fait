// Contexte de dessin partagé par les modules de géométrie : projection, enregistreur, outils de forme, registre des pièces.
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import * as A from "../kit/audit.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";
import { CAR, ENGINE, TIRE } from "../model.mjs";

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
  apron: ["Passage de roue", "Wheelhouse (inner fender apron)", "body"],
  firewall: ["Tablier (coupe)", "Firewall (cut away)", "body"],
  crossF: ["Berceau avant", "Front subframe", "body"],
  crossR: ["Berceau arrière", "Rear subframe", "body"],
  bumperF: ["Poutre de pare-chocs avant", "Front bumper beam", "body"],
  bumperR: ["Poutre de pare-chocs arrière", "Rear bumper beam", "body"],
  crash: ["Absorbeur de choc", "Crash box", "body"],
  trunk: ["Plancher de coffre", "Trunk floor", "body"],
  spare: ["Roue de secours", "Spare wheel", "body"],
  block: ["Bloc-cylindres", "Cylinder block", "engine"],
  engmount: ["Support de moteur (silentbloc)", "Engine mount", "engine"],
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
  throttle: ["Corps de papillon", "Throttle body", "air"],
  airbox: ["Boîtier de filtre à air", "Air filter box", "air"],
  snorkel: ["Conduit d'admission d'air", "Air intake duct", "air"],
  header: ["Collecteur d'échappement", "Exhaust manifold", "air"],
  cat: ["Convertisseur catalytique", "Catalytic converter", "air"],
  pipe: ["Tuyau d'échappement", "Exhaust pipe", "air"],
  reso: ["Silencieux intermédiaire", "Resonator", "air"],
  muffler: ["Silencieux arrière", "Rear muffler", "air"],
  tip: ["Embout d'échappement", "Exhaust tip", "air"],
  o2: ["Capteur d'oxygène (sonde lambda)", "Oxygen sensor", "air"],
  rad: ["Radiateur", "Radiator", "cool"],
  cond: ["Condenseur de climatisation", "A/C condenser", "cool"],
  fan: ["Ventilateurs de refroidissement", "Cooling fans", "cool"],
  hose: ["Boyaux de liquide de refroidissement (durites)", "Coolant hoses", "cool"],
  tank: ["Réservoir d'expansion du liquide de refroidissement", "Coolant reservoir", "cool"],
  bell: ["Carter de convertisseur de couple", "Torque converter housing", "drive"],
  cvt: ["Transmission CVT Lineartronic", "Lineartronic CVT", "drive"],
  transfer: ["Embrayage de transfert (MP-T)", "Transfer clutch (MP-T)", "drive"],
  diffF: ["Différentiel avant", "Front differential", "drive"],
  shaft: ["Arbre de transmission", "Propeller shaft", "drive"],
  bearing: ["Palier central", "Centre support bearing", "drive"],
  ujoint: ["Joint universel (cardan)", "Universal joint", "drive"],
  diffR: ["Différentiel arrière", "Rear differential", "drive"],
  axleF: ["Demi-arbre avant (cardan)", "Front CV axle", "drive"],
  axleR: ["Demi-arbre arrière", "Rear CV axle", "drive"],
  boot: ["Soufflet de cardan", "CV joint boot", "drive"],
  strut: ["Jambe de force MacPherson et ressort", "MacPherson strut and coil spring", "susp"],
  mount: ["Coupelle d'amortisseur", "Strut top mount", "susp"],
  arm: ["Bras inférieur", "Lower control arm", "susp"],
  knuckle: ["Fusée avant (porte-moyeu)", "Steering knuckle", "susp"],
  knuckleR: ["Fusée arrière (porte-moyeu)", "Rear knuckle (hub carrier)", "susp"],
  swayF: ["Barre stabilisatrice avant", "Front anti-roll bar", "susp"],
  swayR: ["Barre stabilisatrice arrière", "Rear anti-roll bar", "susp"],
  shock: ["Amortisseur et ressort arrière", "Rear shock and coil spring", "susp"],
  upper: ["Bras supérieur arrière", "Rear upper control arm", "susp"],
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
  beam: ["Traverse de tableau de bord", "Dashboard cross-car beam", "cabin"],
  pedal: ["Ensemble de pédales", "Pedal assembly", "cabin"],
  shifter: ["Levier de vitesses", "Gear selector", "cabin"],
  console: ["Console centrale", "Centre console", "cabin"],
  belt3: ["Enrouleur de ceinture", "Seat-belt retractor", "cabin"],
};

export function makeCtx({ theme = "dark" } = {}) {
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

  // Valeurs partagées entre systèmes
  const FLOOR_TOP = 23.6;
  const AX = [1, 0, 0];
  const fx = (x, y, z) => G.frameOf([x, y, z], AX, [0, 1, 0], [0, 0, 1]);
  const PISTONS = []; // rempli par moteur
  const NEAR = []; // roues proches, rempli par roues
  const SPIN = 12; // images de rotation des jantes

  return {
    theme, TAU, W, H, FA, RA, TF, TRR, WZ, HALF, CRANK_Z, BORE_R, CYL, PISTON_LEN,
    P, V, at, S, Ln, Dots, TOWARD, SYSTEMS, PARTS, R, used, ROUTES,
    rec, put, box, cylV, turned, discAt, ringAt, prism, slabRing, ball, rod, route, coilV, tireHalves,
    XF, YF, seam, outline, screws, FLOOR_TOP, fx, PISTONS, NEAR, SPIN,
  };
}
