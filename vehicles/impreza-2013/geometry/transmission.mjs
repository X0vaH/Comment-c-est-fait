// Transmission intégrale : CVT, transfert, arbre, différentiels, demi-arbres.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { FA, RA, WZ, P, Dots, turned, discAt, ball, fx } = ctx;
  const CVTF = fx(78, 0, 50);
  turned("transfer", CVTF, [[0, 4.6], [4, 4.6], [5, 6.5], [14, 6.5]], { tone: "hi", inner: G.arcOf(CVTF, 9, 6.5, P) });
  turned("cvt", CVTF, [[14, 11], [18, 13.5, 1], [40, 14, 1], [63, 13.5]], { tone: "hi", inner: [24, 34, 44].map((s) => G.arcOf(CVTF, s, 14, P)).join(""), extra: k.fadedSvg(G.ribsOf(CVTF, 18, 24, 13.7, 26, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
  turned("bell", CVTF, [[63, 13.5], [64.5, 16], [70, 17.5, 1], [70, 18.2]], { tone: "hi", extra: Dots(G.dotsOf(CVTF, 70, 17, 14, P, { fade: [0.04, 0.42] }), { size: 0.45 }) });
  const DFF = G.frameOf([FA, -10, WZ], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  turned("diffF", DFF, [[0, 3], [2, 4.4, 1], [18, 4.4, 1], [20, 3]], { tone: "hi", inner: G.arcOf(DFF, 10, 4.4, P) });
  // Bouchons de vidange de la CVT et des différentiels (positions schématiques)
  const plug = (id, o, dir = [0, 1, 0]) => turned(id, G.frameOf(o, dir, dir[0] ? [0, 1, 0] : [1, 0, 0], [0, 0, 1]), [[0, 1.6], [0.6, 1.6], [0.6, 1.1], [1.8, 1.1]], { tone: "hi" });
  plug("drainC", [113, 13.6, 46]);
  plug("drainF", [FA + 4.4, 5, WZ], [1, 0, 0]);
  plug("drainR", [-142, 7, WZ - 1]);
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
}
