// Admission et échappement.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { CYL, P, Ln, box, cylV, turned, ringAt, route, seam, outline, screws } = ctx;
  box("plenum", [156, -31, 66.6], [180, -20.5, 74], { tone: "mid", r: 3, steps: 5, bevel: 0.6, extra: (plan) => outline(k.insetPlan(plan, 2), 74, 5) });
  // Une tubulure par cylindre de la culasse éloignée (n° 1 et 3), à côté des bobines
  for (const c of CYL.filter((c) => c.side < 0)) cylV("runner", c.x, -22.7, 1.6, 61, 66.6, { tone: "mid", seg: 16 });
  const THR = G.frameOf([172, -31, 70.3], [0, -1, 0], [1, 0, 0], [0, 0, 1]);
  turned("throttle", THR, [[0, 3], [5, 3], [5, 2.6], [7, 2.6]], { tone: "hi", inner: G.arcOf(THR, 2.5, 3, P) });
  box("airbox", [160, -54, 52], [182, -41, 62.6], { tone: "mid", r: 3, steps: 4, bevel: 0.6 });
  box("airf", [159.6, -54.4, 62.6], [182.4, -40.6, 65.4], { tone: "hi", r: 1, steps: 2, bevel: 0, extra: Ln(Array.from({ length: 12 }, (_, i) => k.segment([161 + i * 1.8, -40.6, 62.6], [161 + i * 1.8, -40.6, 65.4], P)).join(""), { tone: "faint" }) });
  box("airbox", [160, -54, 65.4], [182, -41, 76], { tone: "mid", r: 3, steps: 4, bevel: 0.6, extra: screws([[163, -51], [179, -51], [163, -44], [179, -44]].map(([x, y]) => [x, y, 76])) });
  route("snorkel", "snorkel", [[172, -38, 70.3], [172, -41, 70.3]], 2.4, { tone: "mid", limp: true, rings: { pitch: 1.6, fade: [0.1, 0.55] } });
  // Collecteurs d'échappement : chaque culasse descend vers le collecteur sous le moteur (relevé : bas à ~120 mm du sol)
  box("header", [144, -18, 12.3], [156, -6, 20.5], { tone: "hi", r: 2, steps: 3, bevel: 0.5 });
  const HEADERS = [
    { c: CYL[1], land: [153, -9], low: 27 },
    { c: CYL[3], land: [147, -9], low: 27 },
    { c: CYL[0], land: [153, -15], low: 25.6 },
    { c: CYL[2], land: [147, -15], low: 27.5 },
  ];
  for (const h of HEADERS) {
    const y = h.c.side * 26.5;
    route("header", `header${h.c.n}`, [[h.c.x, y, 38], [h.c.x, y, h.low], [h.land[0], h.land[1], h.low], [h.land[0], h.land[1], 20.5]], 1.6, { tone: "hi", bend: 2.4 });
  }
  // Ligne : convertisseur, résonateur, silencieux arrière, embout
  const EXY = -12;
  const EXZ = 14.7; // bas du tuyau à 125 mm du sol, sous le berceau avant
  {
    const CAT = [140, 122]; // catalyseur juste derrière le collecteur, devant le berceau
    const RESO = [10, -24];
    route("pipe", "exhaust", [[144, EXY, EXZ], [-140, EXY, EXZ], [-156, EXY, 25], [-168, EXY, 25]], 2.2, { tone: "hi", maxLength: 22, bend: 4, gaps: [[144 - CAT[0], 144 - CAT[1]], [144 - RESO[0], 144 - RESO[1]]] });
    const CF = G.frameOf([CAT[0], EXY, EXZ], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
    turned("cat", CF, [[0, 2.4], [2, 2.4], [4, 4.6, 1], [14, 4.6, 1], [16, 2.4], [18, 2.4]], { tone: "hi", inner: [6, 12].map((s) => G.arcOf(CF, s, 4.6, P)).join(""), owner: "exhaust" });
    cylV("o2", 142, EXY, 0.9, EXZ + 2.15, EXZ + 6, { tone: "mid", seg: 12, owner: "exhaust" });
    const RF = G.frameOf([RESO[0], EXY, EXZ], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
    turned("reso", RF, [[0, 2.4], [3, 4.2, 1], [31, 4.2, 1], [34, 2.4]], { tone: "hi", inner: G.arcOf(RF, 17, 4.2, P), owner: "exhaust" });
    box("muffler", [-186, -42, 20], [-168, -2, 30], { tone: "hi", r: 7, steps: 8, bevel: 0.8, inner: (plan) => seam(plan, 25, 8) });
    for (const y of [-34, -10]) cylV("muffler", -177, y, 0.8, 30, 36.4, { tone: "lo", seg: 10 });
    route("tip", "tip", [[-186, -30, 23], [-216, -30, 23]], 2.8, { tone: "hi", ends: [true, false] });
    ringAt("tip", G.frameOf([-216, -30, 23], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), 0, 1.2, 2.2, 3.2, { tone: "hi", owner: "tip" });
  }
}
