// Contexte de dessin partagé par les modules de géométrie : projection, enregistreur, outils de forme, registre des pièces.
// makeCtx({ theme, dir, model }) : dir = dossier du véhicule (creations/<slug>), model = son model.mjs importé.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import * as A from "../kit/audit.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const TAU = Math.PI * 2;

const W = 1200;
const H = 610;
const AZIMUTH = 58;
const ELEVATION = 38;

// ---------- Pièces : nom français, nom anglais, système ----------
// Systèmes : <dir>/parts/_systems.json ({ clé: { fr, en, role_fr, role_en } }), dans l'ordre de la légende.
// Fiches : <dir>/parts/<système>.json ; _order.json garde l'ordre historique des pièces (les ids absents suivent).
export function loadParts(dir) {
  const read = (name) => JSON.parse(readFileSync(join(dir, "parts", name), "utf8"));
  const SYSINFO = read("_systems.json");
  const SYSTEMS = Object.fromEntries(Object.entries(SYSINFO).map(([key, s]) => [key, [s.fr, s.en]]));
  const PARTS = {};
  const SHEETS = {}; // fiche complète par id (rôle, caractéristiques, magasins), pour la page
  for (const sys of Object.keys(SYSTEMS)) {
    for (const [id, p] of Object.entries(read(`${sys}.json`))) {
      PARTS[id] = [p.fr, p.en, p.sys];
      SHEETS[id] = p;
    }
  }
  const order = read("_order.json");
  const rank = (id) => (order.includes(id) ? order.indexOf(id) : order.length);
  const sorted = Object.fromEntries(Object.entries(PARTS).sort((a, b) => rank(a[0]) - rank(b[0])));
  return { SYSINFO, SYSTEMS, PARTS: sorted, SHEETS };
}

export function makeCtx({ theme = "dark", dir, model }) {
  // Un véhicule donne CAR et TIRE ; tout autre sujet donne SIZE { length, width, height }, en unités du dessin.
  const { ENGINE = {}, TIRE = { radius: 0, rim: 0, width: 0 }, SIZE } = model;
  const CAR = model.CAR ?? { overhangFront: 0, wheelbase: 0, trackFront: 0, trackRear: 0, ...SIZE };
  const { SYSINFO, SYSTEMS, PARTS, SHEETS } = loadParts(dir);

  // ---------- Implantation (1 unité = 10 mm, x vers l'avant, y vers la gauche, z vers le haut) ----------
  const FA = CAR.length / 2 - CAR.overhangFront; // essieu avant
  const RA = FA - CAR.wheelbase; // essieu arrière
  const TF = CAR.trackFront / 2;
  const TRR = CAR.trackRear / 2;
  const WZ = TIRE.radius;
  const HALF = TIRE.width / 2;
  const CRANK_Z = 50;
  const BORE_R = (ENGINE.bore ?? 0) / 2;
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
      // Points hauts : ceux de la carrosserie, sinon le dessus de la boîte SIZE
      ...(model.CAR
        ? [[25, 50, 100], [-80, -60, 95], [-80, 60, 95]]
        : [-1, 1].flatMap((x) => [-1, 1].map((y) => [(x * CAR.length) / 2, (y * CAR.width) / 2, CAR.height]))),
    ],
    W,
    H,
    // CAMERA (facultatif, model.mjs) : une autre vue pour un sujet qui s’ouvre sur le côté.
    { pad: 40, azimuth: AZIMUTH, elevation: ELEVATION, ...model.CAMERA },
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
    if (moving) svg = `<g data-move="${moving}">${svg}</g>`;
    const named = shapes.map((shape) => rec(shape, id, owner ?? shape.owner));
    R.put({ piece: id, at: ref, bias, svg, shapes: named, name: R.nameFor(`${id}.item`), tag });
    return named;
  }
  // Mouvement plan (x, z) : tout ce que draw() dessine suit model.motion(...)[key] = [dx, dz, angle], l'angle (de x vers z)
  // tournant autour de pivot. Exact pour une face plate perpendiculaire à y ; garder les pièces tournantes minces.
  const MOVERS = {};
  let moving = null;
  function move(key, pivot, draw) {
    if (moving) throw new Error(`mouvement ${key} dans ${moving}`);
    MOVERS[key] = pivot.map((v) => Math.round(v * 100) / 100); // recopié dans la page
    moving = key;
    try { return draw(); } finally { moving = null; }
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
    P, V, at, S, Ln, Dots, TOWARD, SYSTEMS, SYSINFO, PARTS, SHEETS, R, used, ROUTES,
    rec, put, box, cylV, turned, discAt, ringAt, prism, slabRing, ball, rod, route, coilV, tireHalves,
    XF, YF, seam, outline, screws, FLOOR_TOP, fx, PISTONS, NEAR, SPIN, move, MOVERS,
  };
}
