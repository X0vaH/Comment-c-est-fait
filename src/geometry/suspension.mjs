// Suspension et direction.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import * as A from "../../kit/audit.mjs";

export function build(ctx) {
  const { TAU, FA, P, at, S, Ln, put, box, cylV, turned, slabRing, ball, rod, coilV, FLOOR_TOP } = ctx;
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
}
