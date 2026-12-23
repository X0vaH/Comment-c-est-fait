// Échappement à ancre suisse et balancier-spiral. Formes schématiques.
// Pose dessinée : mi-levée, ancre au centre, cheville dans la fourchette.
import { AXIS, LAYER } from "../model.mjs";
import * as A from "../../../kit/audit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as k from "../../../kit/iso-kit.mjs";
import { P, TAU, U, at3, circle, disc, plate, polar, rad, ring, towards, windows } from "./outils.mjs";

const RE = 2.5 * U; // rayon de la roue d'échappement (choix de dessin)
const BALANCE_R = 4.8 * U;
const PIN_R = 1.35 * U;
const YF = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

export function build(ctx) {
  const Y = LAYER.train;
  const E = P.escape;
  const F = P.pallet;
  const B = P.balance;
  const y = Y + 14; // niveau de l'échappement
  const spin = (key, c, level, draw) => ctx.move(key, [c[0], level, c[1] + AXIS], draw);
  const psi = towards(E, F);

  // Roue d'échappement : 15 dents à talon, rotation antihoraire ; au repos une dent porte sur une palette.
  const teeth = Array.from({ length: 15 }, (_, i) => {
    const a = psi + rad(12) + i * (TAU / 15);
    return [polar(E, RE * 0.64, a - rad(13)), polar(E, RE * 0.9, a - rad(8)), polar(E, RE * 0.97, a - rad(7)), polar(E, RE, a), polar(E, RE * 0.66, a - rad(3))];
  }).flat();
  spin("escapeWheel", E, y + 2.4, () => plate(ctx, "escapeWheel", [teeth, ...windows(E, 2.6, RE * 0.5, 4, 1.4)], y, y + 2.4, { owner: "escape" }));
  disc(ctx, "escapeWheel", E, 1.2, y + 2.4, y + 4, { owner: "escape" });

  // Ancre : deux bras vers la roue, baguette et fourchette vers le balancier
  const axis = towards(F, B);
  const reach = Math.hypot(B[0] - F[0], B[1] - F[1]) - PIN_R;
  const along = (r, s) => [F[0] + r * Math.cos(axis) - s * Math.sin(axis), F[1] + r * Math.sin(axis) + s * Math.cos(axis)];
  const tips = [1, -1].map((way) => psi + way * rad(30));
  spin("fork", F, y + 2.4, () => {
    // Ancre d'une seule pièce : traverse portant les palettes, baguette et fourchette
    const body = [[-2.2, -9.2], [1.2, -9.2], [1.6, -2], [reach - 6, -1.7], [reach - 6, 1.7], [1.6, 2], [1.2, 9.2], [-2.2, 9.2], [-1.6, 0]];
    plate(ctx, "palletFork", [body.map(([u, s]) => along(u, s))], y, y + 2.4, { owner: "fork" });
    // Les deux cornes de la fourchette, de part et d'autre de la cheville
    for (const way of [1, -1]) {
      const horn = [[reach - 6, 0], [reach - 6, 3.6], [reach + 2.6, 3.8], [reach + 2.6, 1.9], [reach - 1.6, 1.6], [reach - 1.6, 0]];
      plate(ctx, "palletFork", [horn.map(([u, s]) => along(u, way * s))], y, y + 2.4, { owner: "fork" });
    }
    disc(ctx, "palletFork", F, 1.4, y + 2.4, y + 4.6, { owner: "fork" });
  });
  spin("pallets", F, y + 2.4, () => {
    for (const a of tips) {
      const u = [Math.cos(a), Math.sin(a)];
      const q = (r, s) => [E[0] + u[0] * r - u[1] * s, E[1] + u[1] * r + u[0] * s];
      plate(ctx, "pallets", [[q(RE, -0.9), q(RE, 0.9), q(RE + 2.6, 1), q(RE + 2.6, -1)]], y, y + 2.4, { owner: "fork" });
    }
  });

  // Plateau (derrière la fourchette) et cheville, sur l'axe du balancier
  const pin = polar(B, PIN_R, axis + Math.PI);
  spin("roller", B, y + 0.5, () => plate(ctx, "roller", [circle(B, PIN_R + 2.4, 32)], y - 3, y + 0.5, { owner: "bal" }));
  spin("pin", B, y + 3, () => disc(ctx, "impulsePin", pin, 1.3, y + 0.5, y + 3, { owner: "bal" }));

  // Balancier : serge et trois bras
  const wy = Y - 16; // derrière l'ancre, comme en vrai vu du cadran
  spin("balance", B, wy + 2.4, () => {
    const inner = BALANCE_R - 3.6;
    plate(ctx, "balance", [circle(B, BALANCE_R, 56), ...windows(B, 4.5, inner, 3, 2.6, rad(95))], wy, wy + 2.4, { owner: "bal" });
  });
  // Spiral : de la virole au piton (trait seul ; son bout extérieur s'arrête au piton, porté par le pont de balancier)
  const sy = wy - 7;
  const turns = 5;
  const spiral = (off) => Array.from({ length: turns * 48 + 1 }, (_, i) => {
    const t = i / (turns * 48);
    return polar(B, 4.4 + 12.6 * t + off, t * turns * TAU + rad(20));
  });
  spin("hairspring", B, sy + 1, () => {
    const strip = [...spiral(0.2), ...spiral(-0.2).reverse()];
    const svg = ctx.Ln(k.pathOf(spiral(0).map((p) => at3(ctx, p, sy + 1))), { tone: "hi", className: "coil", free: true });
    ctx.put("hairspring", [B[0], sy + 0.5, B[1] + AXIS], svg, [A.prism(YF, strip.map(([x, z]) => [x, z + AXIS]), sy, sy + 1)], { owner: "bal" });
    ring(ctx, "hairspring", B, 2, 4.2, sy - 0.5, sy + 2, { owner: "bal" });
  });
  // L'axe est sur le pivot : sa rotation ne se verrait pas, il reste un dessin fixe.
  {
    const piece = (y0, y1, r) => ctx.rod("balanceStaff", [B[0], y0, B[1] + AXIS], [B[0], y1, B[1] + AXIS], r, { owner: "bal" });
    piece(sy - 7, sy - 0.5, 1);
    piece(sy + 2, wy, 1.4);
    piece(wy + 2.4, y - 3, 1.8);
  }
}
