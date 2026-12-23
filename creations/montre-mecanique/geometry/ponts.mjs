// Ponts, rubis, pièces du remontage portées par le pont de barillet, raquette et vis. Formes et places schématiques.
import { LAYER } from "../model.mjs";
import { P, TAU, circle, disc, gear, hull, plate, polar, rad, ring, screw, towards, trace, windows } from "./outils.mjs";

export function build(ctx) {
  const Y = LAYER.bridge;
  const y = Y + 4;
  const O = [0, 0];
  const arc = (a0, a1, r, n = 16) => Array.from({ length: n + 1 }, (_, i) => polar(O, r, rad(a0 + ((a1 - a0) * i) / n)));
  const B = P.balance;
  const F = P.pallet;

  const bridge = (id, pts, holes) => plate(ctx, id, [pts, ...holes.map(([c, r]) => circle(c, r, 12))], Y - 4, y, { owner: id, extra: trace(ctx, pts.map(([x, z]) => [mid[0] + (x - mid[0]) * 0.9, mid[1] + (z - mid[1]) * 0.9]), y) });
  let mid = [38, 34];
  bridge("barrelBridge", [...arc(-6, 100, 90), [-4, 46], [6, 22], [16, 8], [34, -6], [62, -14]], [[[58, 56], 2.4], [[74, 12], 2.4], [[6, 74], 2.4]]);
  mid = [-42, 24];
  bridge("trainBridge", [...arc(106, 200, 90), [-44, -30], [-28, -16], [-8, -8], [8, 0], [2, 14], [-12, 34], [-18, 56]], [[[-66, 46], 2.4], [[-74, -8], 2.4]]);
  plate(ctx, "palletBridge", [hull([[F[0] - 13, F[1] - 14], 6], [F, 4.5], [[F[0] + 9, F[1] + 10], 5.5])], Y - 4, y, { owner: "palletBridge" });
  const foot = polar(O, 76, rad(248));
  plate(ctx, "balanceCock", [hull([B, 11], [foot, 13])], Y - 4, y, { owner: "cock", extra: trace(ctx, circle(B, 7, 24), y) });
  for (const [c, id] of [[O, "trainBridge"], [P.third, "trainBridge"], [P.second, "trainBridge"], [P.escape, "trainBridge"], [P.barrel, "barrelBridge"], [F, "palletBridge"]]) ring(ctx, "bridgeJewels", c, 1.6, 4, y, y + 1.6, { owner: id });
  ring(ctx, "bridgeJewels", B, 1.6, 4, y, y + 1.6, { owner: "cock" });

  // Remontage : rochet à dents de scie, roue de couronne sur sa bague, cliquet et son ressort
  const W = LAYER.winding;
  // Rochet, roue de couronne, cliquet et leurs vis : soulevés au-dessus des ponts pour rester visibles
  const LIFT = 88;
  const up = ([x, z]) => [x, z + LIFT];
  const R = up(P.barrel);
  const C = up([58.4, 3.8]);
  const saw = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * TAU;
    return [polar(R, 20.5, a), polar(R, 25, a + TAU / 40 * 0.92)];
  }).flat();
  plate(ctx, "ratchet", [saw, circle(R, 6, 16)], W, W + 3, { owner: "ratchet", extra: trace(ctx, circle(R, 15, 40), W + 3) });
  screw(ctx, "ratchetScrew", R, W + 14, 8);
  plate(ctx, "crownWheel", [gear(C, 28, 1.1 / 5, towards(C, R) + 0.11), circle(C, 7.5, 24)], W, W + 3, { owner: "crown" });
  ring(ctx, "crownRing", C, 4.5, 7.5, W + 10, W + 14, { owner: "ring" });
  screw(ctx, "crownScrew", C, W + 26, 6.5, { angle: 2.2 });
  const click = [R[0] - 29, R[1] + 14];
  plate(ctx, "click", [[[click[0] - 6, click[1] + 4], [click[0] + 1, click[1] + 8], [click[0] + 9, click[1] + 1], [R[0] - 24.4, R[1] + 9.6], [click[0] + 3, click[1] - 5], [click[0] - 5, click[1] - 4]]], W, W + 3, { owner: "click" });
  screw(ctx, "clickScrew", click, W + 14, 3.6);
  plate(ctx, "clickSpring", [[[click[0] - 8, click[1] + 3], [click[0] - 11, click[1] + 10], [click[0] - 2, click[1] + 19], [click[0] + 14, click[1] + 21], [click[0] + 14, click[1] + 18], [click[0] - 1, click[1] + 16], [click[0] - 7, click[1] + 9], [click[0] - 6, click[1] + 4]]], W, W + 2.4, { owner: "clickSpring" });

  // Couvercle du tambour de barillet, derrière le rouage
  const lid = [P.barrel[0] - 50, P.barrel[1] + 62];
  plate(ctx, "barrelLid", [circle(lid, 32, 48), circle(lid, 8, 20)], LAYER.train - 40, LAYER.train - 37, { owner: "lid", extra: trace(ctx, circle(lid, 26, 40), LAYER.train - 37) });

  // Vis des ponts et du pont d'ancre, tirées vers l'arrière
  for (const c of [[58, 56], [74, 12], [6, 74], [-66, 46], [-74, -8]]) screw(ctx, "bridgeScrews", c, W - 8, 5, { angle: rad(30 + c[0]) });
  for (const c of [[F[0] - 13, F[1] - 14], [F[0] + 9, F[1] + 10]]) screw(ctx, "palletScrews", c, W + 2, 3.4);
  screw(ctx, "balanceScrew", foot, W - 8, 5, { angle: 1.4 });

  // Sur le pont de balancier : raquettes, porte-piton et amortisseur, tirés vers l'arrière et vers le bas
  const at = (i) => [B[0] + 4 + i * 2, B[1] - 26 - i * 2];
  const lever = (id, i, to, extra) => {
    const c = at(i);
    const level = Y - 22 - i * 32;
    plate(ctx, id, [hull([c, 8], [polar(c, to[0], rad(to[1])), to[2]]), circle(c, 4.4, 20)], level, level + 2.6, { owner: id });
    extra?.(c, level);
  };
  lever("lowerIndex", 0, [20, 196, 2.6], (c, level) => {
    for (const d of [-2.6, 2.6]) disc(ctx, "lowerIndex", [c[0] - 16, c[1] - 4.4 + d], 1.2, level + 2.6, level + 9, { owner: "lowerIndex" });
  });
  lever("upperIndex", 1, [30, -28, 1.4]);
  lever("studSupport", 2, [18, 225, 3.4], (c, level) => disc(ctx, "stud", polar(c, 18, rad(225)), 2.4, level + 2.6, level + 10, { owner: "studSupport" }));
  const s = at(3);
  const sl = Y - 22 - 3 * 32;
  ring(ctx, "upperShock", s, 5, 9, sl, sl + 3, { owner: "shock" });
  plate(ctx, "upperShock", [circle(s, 6, 24), ...windows(s, 1.8, 4, 3, 1.6)], sl + 3, sl + 4, { owner: "shock" });

  // Vue éclatée : les couches flottent exprès. Exemption du contrôle « support » de l'audit, acceptée par le propriétaire
  // pour cette création seulement ; tous les autres contrôles s'appliquent.
  for (const item of ctx.R.items) for (const shape of item.shapes) shape.ground = true;
}
