// Moteur boxer FB20 : bloc, culasses, accessoires, courroie, pistons.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";
import { pinOf } from "../model.mjs";

export function build(ctx) {
  const { TAU, BORE_R, CYL, P, S, Ln, Dots, R, used, rec, put, box, cylV, turned, route, seam, screws, fx, PISTONS } = ctx;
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
  box("cam", [151, -36, 39.5], [187, -32.8, 59.5], { tone: "mid", r: 1.2, extra: screws([155, 169, 183].map((x) => [x, -34.4, 59.5])) });
  // Joint de couvre-culasse : cadre mince entre la culasse et le couvre-culasse (côté éloigné ; l'autre culasse est coupée)
  for (const [a, b] of [[[150.4, 38.6], [187.6, 39.8]], [[150.4, 59.2], [187.6, 60.4]], [[150.4, 39.8], [151.6, 59.2]], [[186.4, 39.8], [187.6, 59.2]]]) box("vcg", [a[0], -32.8, a[1]], [b[0], -32, b[1]], { tone: "hi", r: 0.2, steps: 2, bevel: 0, owner: "vcg" });
  // Bougies : une par cylindre, vissées sur le côté extérieur des culasses (position schématique)
  for (const c of CYL) {
    const F = G.frameOf(c.side > 0 ? [c.x, 32, 40] : [c.x, -36, 52], [0, c.side, 0], [1, 0, 0], [0, 0, 1]);
    turned("plug", F, [[0, 0.7], [1.4, 0.7], [1.4, 1.15], [2.6, 1.15], [2.6, 0.65], [4.2, 0.65], [4.2, 0.35], [4.9, 0.35]], { tone: "hi", inner: G.arcOf(F, 2, 1.15, P), owner: `plug${c.n}` });
  }
  // Soupape RGC et son boyau vers le collecteur d'admission (emplacement schématique)
  cylV("pcv", 150, -19, 1.3, 62, 65.4, { tone: "hi", seg: 14 });
  route("pcv", "pcvHose", [[150, -19, 65.4], [150, -19, 72], [150, -27, 72], [156, -27, 72]], 0.6, { tone: "mid", limp: true, bend: 3 });
  for (const c of CYL.filter((c) => c.side < 0)) {
    const plan = { x: c.x - 2.5, y: -28, w: 5, d: 3, r: 0.8 };
    put("coil", [c.x, -26.5, 63.6], S(k.cylinder(c.x, -26.5, 2, 61, 3.6, P, 16), { tone: "mid" }) + S(k.slabOf(plan, 64.6, 1.6, P, 2), { tone: "mid" }), [A.cylinder(c.x, -26.5, 2, 61, 3.6), A.slab(plan, 64.6, 1.6, {}, 2)], { owner: `coil${c.n}` });
  }
  box("pan", [152, -17, 30], [184, 17, 36], { tone: "mid", r: 3, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 33, 4) });
  // Bouchon de vidange d'huile au bas du carter (côté et orientation schématiques)
  turned("dplug", G.frameOf([168, 17, 32.4], [0, 1, 0], [1, 0, 0], [0, 0, 1]), [[0, 1.5], [0.5, 1.5], [0.5, 1.1], [1.8, 1.1]], { tone: "hi" });
  cylV("oilf", 183, 0, 3.4, 62, 68.6, { tone: "mid", extra: k.fadedSvg(G.ribsOf(G.frameOf([183, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 63, 67.6, 3.4, 18, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
  put("dip", [186, 18, 66], S(k.cylinder(186, 18, 0.5, 62, 8, P, 10), { tone: "mid" }) + S(k.cylinder(186, 18, 1.4, 70, 1.4, P, 12), { tone: "hi" }), [A.cylinder(186, 18, 0.5, 62, 8), A.cylinder(186, 18, 1.4, 70, 1.4)], { owner: "dip" });
  // Supports moteur sur les longerons
  box("engmount", [160, 32, 42], [168, 42, 48], { tone: "mid", r: 1, steps: 2, extra: screws([[162, 40], [166, 40]].map(([x, y]) => [x, y, 48])) });
  box("engmount", [160, -42, 42], [168, -36, 48], { tone: "mid", r: 1, steps: 2 });
  // Poulie de vilebrequin, accessoires et courroie (axes longitudinaux)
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
  CYL.forEach((c, index) => {
    const F = G.frameOf([c.x, 0, 50], [0, c.side, 0], [1, 0, 0], [0, 0, 1]);
    const theta0 = c.n <= 2 ? 0 : Math.PI;
    const y0 = pinOf(theta0);
    const svg = S(G.disc(y0 - 3, y0 + 2, BORE_R, F, P), { tone: "hi", lit: true }) + Ln([y0 + 1, y0].map((s) => G.arcOf(F, s, BORE_R, P)).join(""), { tone: "lo" });
    PISTONS.push({ n: c.n, side: c.side, y0 });
    used.add("piston");
    R.put({ piece: "piston", at: G.pointOf(F, y0, 0, 0), bias: 1, svg, shapes: [rec(A.disc(F, y0 - 3, y0 + 2, BORE_R), `piston${c.n}`)], name: `piston${c.n}`, tag: `data-piston="${index}"` });
  });
}
