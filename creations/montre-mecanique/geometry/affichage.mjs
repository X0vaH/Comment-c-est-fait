// Cadran générique (petite seconde à 9 h), fixateurs et aiguilles. Pose dessinée : 10 h 08 min 34 s.
import { AXIS, LAYER } from "../model.mjs";
import { P, TAU, circle, disc, ink, plate, polar, rad, ring, trace } from "./outils.mjs";
import * as k from "../../../kit/iso-kit.mjs";

const O = [0, 0];
// Angle horaire (sens des aiguilles depuis 12 h) vers angle du plan
const hour = (deg) => rad(90 - deg);

function numeral(ctx, text, [x, z], y, size = 17) {
  const m = k.sideMatrix([x, y], z + AXIS, ctx.P, "left");
  return `<text class="ink" transform="${m}" font-size="${size}" text-anchor="middle" dy="${(size * 0.36).toFixed(1)}" font-family="Georgia,serif" font-weight="700" pointer-events="none">${text}</text>`;
}

export function build(ctx) {
  const Y = LAYER;
  const y = Y.dial + 3;
  let marks = "";
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    // Le guichet de petite seconde remplace le repère de 9 h
    if (Math.abs(i - 30) < 4) continue;
    const big = i % 5 === 0;
    const w = big ? 1.6 : 0.5;
    const r0 = big ? 76 : 83;
    marks += ink(ctx, [[r0 * c + w * s, r0 * s - w * c], [88 * c + w * s, 88 * s - w * c], [88 * c - w * s, 88 * s + w * c], [r0 * c - w * s, r0 * s + w * c]], y);
  }
  marks += numeral(ctx, "12", [0, 61], y) + numeral(ctx, "3", [63, 0], y) + numeral(ctx, "6", [0, -63], y);
  disc(ctx, "dial", O, 93, Y.dial - 3, y, { extra: marks, owner: "dial" });
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const w = i % 3 ? 0.4 : 0.9;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const q = (r, side) => [P.second[0] + r * c + side * s, r * s - side * c];
    ticks += ink(ctx, [q(17, w), q(21, w), q(21, -w), q(17, -w)], y + 1);
  }
  disc(ctx, "subDial", P.second, 23, y, y + 1, { tone: "lo", extra: trace(ctx, circle(P.second, 15, 36), y + 1) + ticks, owner: "dial" });
  for (const a of [rad(28), rad(208)]) disc(ctx, "dialFastener", polar(O, 86, a), 3.5, Y.dial - 14, Y.dial - 3, { owner: "dial" });

  // Aiguilles : plaques minces, chacune sur son canon
  const hand = (id, c, deg, length, tail, width, layer, hub) => {
    const a = hour(deg);
    const u = [Math.cos(a), Math.sin(a)];
    const q = (r, s) => [c[0] + u[0] * r - u[1] * s, c[1] + u[1] * r + u[0] * s];
    ctx.move(id, [c[0], layer + 1.5, c[1] + AXIS], () => {
      plate(ctx, id, [[q(-tail, width * 0.7), q(0, width), q(length * 0.72, width * 0.85), q(length, 0), q(length * 0.72, -width * 0.85), q(0, -width), q(-tail, -width * 0.7)]], layer, layer + 1.5, { owner: id });
      ring(ctx, id, c, 1.2, hub, layer + 1.5, layer + 4, { owner: id });
    });
  };
  hand("hourHand", O, 304.3, 50, 12, 5, Y.hands, 8);
  hand("minuteHand", O, 51.4, 76, 14, 3.6, Y.hands + 7, 6);
  hand("secondHand", P.second, 204, 20, 7, 1.6, Y.hands, 3.4);
  // Repères des deux axes qui relient le rouage aux aiguilles, interrompus par chaque pièce traversée
  const axis = (c, spans) => spans.forEach(([y0, y1]) => ctx.rod("handAxes", [c[0], y0, c[1] + AXIS], [c[0], y1, c[1] + AXIS], 0.9, { owner: "axes" }));
  axis(O, [[Y.train + 22, Y.plate - 4], [Y.plate + 6, Y.motion - 5], [Y.motion + 8, Y.dial - 3], [Y.dial + 3, Y.hands]]);
  axis(P.second, [[Y.train + 26, Y.plate - 4], [Y.plate + 6, Y.dial - 3], [Y.dial + 4, Y.hands]]);
  disc(ctx, "minuteHand", O, 2, Y.hands + 11, Y.hands + 13, { owner: "minuteHand" });
}
