// Côté gauche : cylindre et chapelle de tiroir coupés, piston, crosse, bielles, manetons, pompe à vide et distribution.
import { arc, block, circle, cyl, link, prismX, prismY, solid } from "./outils.mjs";
import { MOTION } from "../model.mjs";
import { DRIVERS } from "./roues.mjs";

const Z = MOTION.drive;
const CY = 26;
const VZ = 34; // axe du tiroir

export function build(ctx) {
  const { move, rod, box } = ctx;
  const t = MOTION.theta;
  const c = MOTION.crank;
  const off = [c * Math.cos(t), c * Math.sin(t)];
  const pin = (x) => [x + off[0], Z + off[1]];
  const big = pin(MOTION.axle);
  const X = big[0] + Math.sqrt(MOTION.rod ** 2 - off[1] ** 2); // axe de crosse, pose dessinée
  const PX = X + 39.4; // centre du piston

  // ---------- Cylindre : moitié arrière seulement (coupe), couvercles et chapelle ----------
  const cutY = (y) => (f) => f.n[1] > 0.99 && Math.abs(f.c[1] - y) < 0.05;
  for (const [a0, a1] of [[90, 180], [180, 270]]) solid(ctx, "cylinder", arc({ x0: 163, x1: 187, r0: 7.6, t: 1.7, a0, a1, y: CY, z: Z, step: 15, len: 30 }), { cut: cutY(CY), owner: "cyl", ref: [175, CY - 6, a0 === 90 ? Z + 5 : Z - 5] });
  // fond : intérieur alésé, couvercles en demi-disques
  const half = (r) => [[CY, Z + r], ...Array.from({ length: 11 }, (_, i) => { const a = (Math.PI / 2) + (Math.PI * (i + 1)) / 12; return [CY + r * Math.cos(a), Z + r * Math.sin(a)]; }), [CY, Z - r]];
  solid(ctx, "cylinderCovers", [prismX(half(7.6), 161.6, 163)], { cut: cutY(CY), owner: "cyl" });
  solid(ctx, "cylinderCovers", [prismX(half(7.6), 187, 188.6)], { cut: cutY(CY), owner: "cyl" });
  solid(ctx, "cylinderCovers", [prismX(half(2.3), 159.6, 161.6)], { cut: cutY(CY), owner: "cyl" });
  // Chapelle du tiroir au-dessus
  solid(ctx, "valveChest", arc({ x0: 163, x1: 187, r0: 3.5, t: 0.9, a0: 90, a1: 270, y: CY, z: VZ, step: 20 }), { cut: cutY(CY), owner: "cyl" });
  for (const x of [161.6, 187]) solid(ctx, "valveChest", [prismX([[CY, VZ + 3.5], [CY - 2.5, VZ + 2.5], [CY - 3.5, VZ], [CY - 2.5, VZ - 2.5], [CY, VZ - 3.4]], x, x + 1.4)], { cut: cutY(CY), owner: "cyl", bias: 3 });
  // Bloc qui attache le cylindre au longeron
  solid(ctx, "cylinderBlock", [block([163, 14, 17], [187, 18.4, 34])], { owner: "cyl" });
  // Purges sous le cylindre
  for (const x of [165.5, 184.5]) {
    cyl(ctx, "drainCocks", "z", [x, CY - 2, 0], 0.8, 11.8, Z - 7.2, { tone: "hi", owner: "cyl" });
    box("drainCocks", [x - 1.2, CY - 3.2, 10.4], [x + 1.2, CY - 0.8, 11.8], { tone: "hi", r: 0.4, steps: 2, owner: "cyl" });
  }
  rod("drainCocks", [166.7, CY - 2, 11], [183.3, CY - 2, 11], 0.35, { owner: "cyl" });

  // ---------- Piston, segments, tige : translation en x ----------
  move("crosshead", [X, CY, Z], () => {
    // Piston en tranches, les segments dans leurs gorges
    for (const [s0, s1, rr, id] of [[-1.6, -0.95, 5.5, "piston"], [-0.95, -0.45, 5.5, "pistonRings"], [-0.45, 0.45, 5.3, "piston"], [0.45, 0.95, 5.5, "pistonRings"], [0.95, 1.6, 5.5, "piston"]])
      cyl(ctx, id, "x", [0, CY, Z], rr, PX + s0, PX + s1, { tone: "hi", owner: "cyl", bias: 2 + s0 * 0.1 });
    cyl(ctx, "pistonRod", "x", [0, CY, Z], 1.15, X + 3.6, PX - 1.6, { tone: "hi", owner: "cyl", bias: 1.5 });
    // Crosse et bras qui mène la pompe à vide
    solid(ctx, "crosshead", [block([X - 3.6, 25.8, Z - 3.1], [X + 3.6, 27.8, Z + 3.1])], { owner: "cross" });
    cyl(ctx, "crosshead", "y", [X, 0, Z], 1.2, 27.8, 28.5, { tone: "hi", owner: "cross", bias: 1 });
    solid(ctx, "crosshead", [prismY([[X - 1.2, 13.2], [X + 1.2, 13.2], [X + 1.2, Z - 3.1], [X - 1.2, Z - 3.1]], 26, 27.4)], { owner: "cross" });
  });
  cyl(ctx, "vacuumPump", "x", [0, 26.7, 14.4], 2.6, 92, 112, { tone: "hi", owner: "cross" });
  // Tige de la pompe : dessinée longue puis coupée à l'écran au fond de la pompe, pour coulisser sans trou.
  const [fx, fy] = ctx.at([112, 26.7, 14.4]);
  const [ux, uy] = ctx.at([112, 26.7, 24.4]).map((v, i) => (v - [fx, fy][i]) * 3);
  const [ax, ay] = ctx.at([152, 26.7, 14.4]).map((v, i) => v - [fx, fy][i]);
  const window112 = [[fx + ux, fy + uy], [fx + ux + ax, fy + uy + ay], [fx - ux + ax, fy - uy + ay], [fx - ux, fy - uy]].map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L");
  move("crosshead", [X, CY, Z], () => {
    rod("vacuumPump", [112, 26.7, 14.4], [X - 1.2, 26.7, 14.4], 0.8, { owner: "cross", bias: 4 });
  });
  const item = ctx.R.items[ctx.R.items.length - 1];
  const long = [X - 34, 112].map((x) => ctx.at([x, 26.7, 14.4]).map((v) => v.toFixed(1)).join(" "));
  item.svg = `<defs><clipPath id="pompe"><path d="M${window112}Z"/></clipPath></defs><g clip-path="url(#pompe)">${item.svg.replace('<g data-move="crosshead">', `<g data-move="crosshead">${ctx.Ln(`M${long[0]}L${long[1]}`, { tone: "hi", className: "rodtail" })}`)}</g>`;
  solid(ctx, "vacuumPump", [block([100, 26, 17], [101.6, 27.4, 35.4])], { owner: "cross" });
  // Glissières et leur support
  for (const z0 of [Z + 3.2, Z - 4.5]) solid(ctx, "slideBars", [block([120, 25.8, z0], [159.6, 28.4, z0 + 1.3])], { owner: "cross" });
  solid(ctx, "slideBars", [block([120, 26.2, Z + 4.5], [122, 28.4, 35.4])], { owner: "cross" });

  // ---------- Bielles et manetons ----------
  const [a, b, d] = DRIVERS.map(pin);
  move("coupling", [b[0], 23, b[1]], () => {
    solid(ctx, "couplingRods", [prismY(link(a, 2.6, b, 2.9), 22, 23.4)], { owner: "coup", ref: [(a[0] + b[0]) / 2, 23.4, a[1]] });
    solid(ctx, "couplingRods", [prismY(link([b[0] + 6, b[1]], 1.7, d, 2.6), 22, 23.4)], { owner: "coup", ref: [(b[0] + d[0]) / 2, 23.4, b[1]] });
    solid(ctx, "couplingRods", [prismY(circle(b[0] + 6, b[1], 2.1, 16), 23.4, 23.9)], { owner: "coup", bias: 1 });
    for (const [i, p] of [a, b, d].entries()) {
      cyl(ctx, "crankPins", "y", [p[0], 0, p[1]], 1.3, 21, 22, { tone: "hi", owner: "coup", bias: -0.5 });
      if (i !== 1) cyl(ctx, "crankPins", "y", [p[0], 0, p[1]], 1.8, 23.4, 24, { tone: "hi", owner: "coup", bias: 1.5 });
    }
  });
  const small = [X, Z];
  move("conrod", [big[0], 25, big[1]], () => {
    solid(ctx, "connectingRod", [prismY(link(big, 3.3, small, 2.3), 24, 25.7)], { owner: "coup", ref: [(big[0] + X) / 2, 25.7, (big[1] + Z) / 2], bias: 1 });
    cyl(ctx, "connectingRod", "y", [big[0], 0, big[1]], 1.9, 25.7, 26.4, { tone: "hi", owner: "coup", bias: 2 });
  });

  // ---------- Tiroir et distribution ----------
  const V = 175 + MOTION.valve * 0.2;
  move("valve", [V, CY, VZ], () => {
    for (const x of [V - 8.4, V + 5.4]) cyl(ctx, "pistonValve", "x", [0, CY, VZ], 2.4, x, x + 3, { tone: "hi", owner: "cyl", bias: 2 });
    cyl(ctx, "pistonValve", "x", [0, CY, VZ], 1, V - 5.4, V + 5.4, { tone: "mid", owner: "cyl", bias: 1.5 });
    rod("valveRod", [150, CY, VZ], [V - 8.4, CY, VZ], 0.75, { owner: "cyl" });
  });
  move("rocker", [150, CY, 24.5], () => {
    solid(ctx, "rocker", [prismY(link([150, VZ], 1.4, [150, 24.5], 2), 24.4, 25.2)], { owner: "cyl", ref: [150, 25, 29] });
  });
  rod("rocker", [150, 14, 24.5], [150, 24.4, 24.5], 1.1, { owner: "cyl" });

  // Distribution Stephenson entre les longerons, vue par une ouverture du longeron (représentation schématique)
  solid(ctx, "eccentricRods", [prismY(link([56, 21.5], 1.2, [86, 27], 0.9), 7, 8)], { owner: "valvegear", ref: [70, 8, 24] });
  cyl(ctx, "eccentricRods", "y", [MOTION.axle, 0, Z], 4.4, 8, 9, { tone: "hi", owner: "valvegear" });
  solid(ctx, "eccentricRods", [prismY(link([56, 24], 1.2, [86, 32.5], 0.9), 9, 10)], { owner: "valvegear", ref: [70, 10, 28] });
  const linkPts = [[84.6, 25], [87.4, 25.2], [88.6, 29.8], [87.4, 34.6], [84.6, 34.8], [86, 29.8]];
  solid(ctx, "expansionLink", [prismY([linkPts[0], linkPts[1], linkPts[2], linkPts[5]], 8, 11), prismY([linkPts[5], linkPts[2], linkPts[3], linkPts[4]], 8, 11)], { owner: "valvegear" });
  box("expansionLink", [86, 10.8, 28.4], [89.5, 11.8, 31.2], { tone: "hi", r: 0.3, steps: 1, owner: "valvegear" });
  solid(ctx, "weighshaft", [prismY(link([86, 34.4], 0.8, [80, 39], 0.8), 11, 12), prismY(link([80, 39], 1.6, [80, 39.1], 1.6), 9, 12.6)], { owner: "valvegear" });
  rod("weighshaft", [80, -12, 39], [80, 12, 39], 1, { owner: "valvegear" });
  rod("reversingRod", [80, -12, 39], [80, -16.4, 39], 0.8, { owner: "valvegear" });
  solid(ctx, "reversingRod", [prismY(link([80, 39], 1.1, [76, 43], 0.8), -17.2, -16.4)], { owner: "valvegear" });
  rod("reversingRod", [76, -16.8, 43], [-28, -16.8, 43], 0.6, { owner: "valvegear" });
}
