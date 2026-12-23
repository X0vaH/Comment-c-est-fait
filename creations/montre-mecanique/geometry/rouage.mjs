// Rouage : barillet et ressort, mobiles de centre, moyen et de seconde, pignon d'échappement.
// Dentures à vérifier ; modules et entraxes : choix de dessin qui ferment les engrènements.
import * as A from "../../../kit/audit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as k from "../../../kit/iso-kit.mjs";
import { AXIS, LAYER, MOTION } from "../model.mjs";
import { P, TAU, at3, circle, disc, frame, gear, plate, polar, towards, windows } from "./outils.mjs";

const T = MOTION.teeth;
const YF = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
// Forme vraie d'une plaque percée : contour et trou reliés par une fente sans largeur.
const pierced = (outer, hole, y0, y1) => A.prism(YF, [...outer, outer[0], hole[0], ...[...hole].reverse()].map(([x, z]) => [x, z + AXIS]), y0, y1);
const MODULE = { barrel: 0.155, center: 0.125, third: 0.115, second: 0.1 };

export function build(ctx) {
  const Y = LAYER.train;
  const level = [-14, -7, 0, 7].map((d) => Y + d); // du fond vers le cadran
  const H = 2.6;
  const spin = (id, c, y, loops, owner, opts) => ctx.move(id, [c[0], y + H, c[1] + AXIS], () => plate(ctx, id, loops, y, y + H, { owner, ...opts }));
  const arbor = (id, c, y0, y1, r, owner) => ctx.rod(id, [c[0], y0, c[1] + AXIS], [c[0], y1, c[1] + AXIS], r, { owner });
  // Une roue menante a une dent sur la ligne des centres ; le pignon mené y présente un creux.
  const mesh = (a, b, n) => [towards(a, b), towards(b, a) + Math.PI / n];

  const pairs = [
    ["barrel", P.barrel, "centerPinion", P.center, MODULE.barrel, T.barrel, T.centerPinion, level[0]],
    ["centerWheel", P.center, "thirdPinion", P.third, MODULE.center, T.center, T.thirdPinion, level[1]],
    ["thirdWheel", P.third, "secondPinion", P.second, MODULE.third, T.third, T.secondPinion, level[2]],
    ["secondWheel", P.second, "escapePinion", P.escape, MODULE.second, T.second, T.escapePinion, level[3]],
  ];
  for (const [id, a, pid, b, m, n, leaves, y] of pairs) {
    const [pa, pb] = mesh(a, b, leaves);
    const rim = (m * 5 * n) / 2 - 1.1 * m * 5 - 3;
    if (id === "barrel") {
      // Tambour ouvert : denture, fond, puis le ressort visible à l'intérieur
      spin(id, a, y, [gear(a, n, m, pa), circle(a, rim - 1, 48)], "barrel", { shapes: [pierced(gear(a, n, m, pa), circle(a, rim - 1, 48), y, y + H)] });
      ctx.move("barrel", [a[0], y, a[1] + AXIS], () => disc(ctx, "barrel", a, rim - 1, y - 2, y, { tone: "lo", owner: "barrel" }));
      ctx.move("barrel", [a[0], y + 6, a[1] + AXIS], () => plate(ctx, "barrel", [circle(a, rim - 1, 48), circle(a, rim - 3.5, 48)], y + H, y + 6, { owner: "barrel", shapes: [A.ring(frame(a, 0), y + H, y + 6, rim - 3.5, rim - 1)] }));
    } else {
      spin(id, a, y, [gear(a, n, m, pa), ...windows(a, 4.5, rim, 5, 2.4)], id);
    }
    spin(pid, b, y, [gear(b, leaves, m, pb)], pid === "escapePinion" ? "escape" : pid.replace("Pinion", "Wheel"));
  }

  // Ressort moteur : lame enroulée, serrée près de l'arbre et contre la paroi (trait épais, ses bouts sont accrochés)
  const c = P.barrel;
  const turns = 6;
  const spiral = (off) => Array.from({ length: turns * 36 + 1 }, (_, i) => {
    const t = i / (turns * 36);
    return polar(c, 8.6 + 22.6 * (t + 0.1 * Math.sin(t * Math.PI * 2)) + off, t * turns * TAU);
  });
  const zs = level[0] + 2;
  const half = (turns * 36) / 2;
  for (const keep of [(i) => Math.floor(i / 18) % 2 === 0, (i) => Math.floor(i / 18) % 2 === 1]) {
    let d = "";
    const shapes = [];
    for (let j = 0; j < half * 2; j += 18) {
      if (!keep(j)) continue;
      const run = (off) => spiral(off).slice(j, j + 19);
      d += k.pathOf(run(0).map((p) => at3(ctx, p, zs)));
      shapes.push(A.prism(YF, [...run(0.3), ...run(-0.3).reverse()].map(([x, z]) => [x, z + AXIS]), level[0] + 0.4, level[0] + 4));
    }
    ctx.move("barrel", [c[0], zs, c[1] + AXIS], () => ctx.put("mainspring", [c[0], zs, c[1] + AXIS], ctx.Ln(d, { tone: "hi", className: "spring", free: true }), shapes, { owner: "barrel" }));
  }

  arbor("barrelArbor", c, level[0], level[0] + 4, 3, "barrel");
  arbor("barrelArbor", c, level[0] + 4, level[0] + 9, 7.6, "barrel");
  arbor("barrelArbor", c, level[0] + 9, level[0] + 13, 4, "barrel");

  // Axes des mobiles : du pignon à la roue, puis un pivot devant
  arbor("centerWheel", P.center, level[0] + H, level[1], 2, "centerWheel");
  arbor("centerWheel", P.center, level[1] + H, Y + 22, 1.4, "centerWheel");
  arbor("thirdWheel", P.third, level[1] + H, level[2], 1.5, "thirdWheel");
  arbor("thirdWheel", P.third, level[2] + H, Y + 8, 1, "thirdWheel");
  arbor("secondWheel", P.second, level[2] + H, level[3], 1.5, "secondWheel");
  arbor("secondWheel", P.second, level[3] + H, Y + 26, 0.9, "secondWheel");
  arbor("escapePinion", P.escape, level[3] + H, Y + 14, 1.2, "escape");
}
