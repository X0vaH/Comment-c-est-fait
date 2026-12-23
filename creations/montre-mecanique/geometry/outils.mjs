// Outils de la montre : plaques plates perpendiculaires à l'axe (profil [x, z] autour de l'axe des aiguilles, en unités),
// roues dentées, disques et tiges d'axe y. Une plaque tournante reste exacte en isométrique si elle est mince.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";
import { AXIS, POS } from "../model.mjs";

export const U = 5; // unités par mm
export const TAU = Math.PI * 2;
export const rad = (d) => (d * Math.PI) / 180;
const YF = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

// Position d'un axe [x, z] en unités, autour de l'axe des aiguilles (z = 0 ici, AXIS ajouté au dessin).
export const P = Object.fromEntries(Object.entries(POS).map(([key, [x, z]]) => [key, [x * U, z * U]]));
export const polar = ([cx, cz], r, a) => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
export const circle = (c, r, n = 32, from = 0) => Array.from({ length: n }, (_, i) => polar(c, r, from + (i / n) * TAU));
export const towards = ([ax, az], [bx, bz]) => Math.atan2(bz - az, bx - ax);
export const hull = (...circles) => G.hullOf(circles.flatMap(([c, r]) => circle(c, r, 20)));
export const at3 = (ctx, [x, z], y) => ctx.at([x, y, z + AXIS]);
export const loop = (ctx, pts, y) => k.pathOf(pts.map((p) => at3(ctx, p, y)), true);

// Plaque : loops = [contour, trou…] ; y0 = arrière, y1 = face avant.
export function plate(ctx, id, loops, y0, y1, { extra = "", owner, shapes } = {}) {
  const { V } = ctx;
  const sides = ["", ""];
  let edges = "";
  loops.forEach((pts, i) => {
    let area = 0;
    pts.forEach(([x, z], j) => {
      const [u, w] = pts[(j + 1) % pts.length];
      area += x * w - u * z;
    });
    const out = (area > 0) === (i === 0) ? 1 : -1;
    pts.forEach((a, j) => {
      const b = pts[(j + 1) % pts.length];
      const nx = out * (b[1] - a[1]);
      const nz = -out * (b[0] - a[0]);
      if (nx * V[0] + nz * V[2] <= 0) return;
      const quad = [at3(ctx, a, y0), at3(ctx, b, y0), at3(ctx, b, y1), at3(ctx, a, y1)];
      sides[nz > Math.abs(nx) ? 1 : 0] += k.pathOf(quad, true);
      edges += k.pathOf([quad[0], quad[1]]);
    });
  });
  const back = loops.map((pts) => loop(ctx, pts, y0)).join("");
  const front = loops.map((pts) => loop(ctx, pts, y1)).join("");
  const svg = `<g class="iso-solid"><path class="iso-fill" fill-rule="evenodd" d="${back}"/><path class="iso-shade" data-shade="1" d="${sides[0]}"/><path class="iso-shade" data-shade="3" d="${sides[1]}"/><path class="iso-line iso-edge" data-tone="lo" d="${edges}"/><path class="iso-top" fill-rule="evenodd" d="${front}"/><path class="iso-line iso-edge" data-tone="hi" d="${front}"/>${extra}</g>`;
  const c = loops[0].reduce((a, p) => [a[0] + p[0] / loops[0].length, a[1] + p[1] / loops[0].length], [0, 0]);
  const real = shapes ?? [A.prism(YF, loops[0].map(([x, z]) => [x, z + AXIS]), y0, y1)];
  return ctx.put(id, [c[0], (y0 + y1) / 2, c[1] + AXIS], svg, real, { owner });
}

// Disque ou cylindre d'axe y, anneau d'axe y
export const frame = ([x, z], y) => G.frameAlong([x, y, z + AXIS], [0, 1, 0]);
export const disc = (ctx, id, c, r, y0, y1, opts) => ctx.turned(id, frame(c, 0), [[y0, r], [y1, r]], opts);
export const ring = (ctx, id, c, rIn, rOut, y0, y1, opts) => ctx.ringAt(id, frame(c, 0), y0, y1, rIn, rOut, opts);

// Trait fermé ou marque peinte sur une face
export const trace = (ctx, pts, y, className = "") => ctx.Ln(loop(ctx, pts, y), { tone: "lo", className });
export const ink = (ctx, pts, y, className = "ink") => `<path class="${className}" d="${loop(ctx, pts, y)}"/>`;

// Vis : tête cylindrique fendue (face avant en y1) et bout de tige derrière.
export function screw(ctx, id, c, y, r = 4, { owner, angle = 0.6 } = {}) {
  const slot = [polar(c, r * 0.98, angle), polar(c, r * 0.98, angle + Math.PI)];
  const d = k.pathOf(slot.map((p) => at3(ctx, p, y + 3)));
  disc(ctx, id, c, r * 0.5, y - 7, y, { tone: "lo", owner: owner ?? `v${c}` });
  disc(ctx, id, c, r, y, y + 3, { extra: ctx.Ln(d, { tone: "hi", free: true }), owner: owner ?? `v${c}` });
}

// Contour d'une roue : N dents de module m (mm), la première à l'angle phase.
export function gear(c, n, m, phase) {
  const rp = (m * U * n) / 2;
  const p = TAU / n;
  return Array.from({ length: n }, (_, i) => {
    const a = phase + i * p;
    return [polar(c, rp - 1.1 * m * U, a - 0.3 * p), polar(c, rp + 0.9 * m * U, a - 0.12 * p), polar(c, rp + 0.9 * m * U, a + 0.12 * p), polar(c, rp - 1.1 * m * U, a + 0.3 * p)];
  }).flat();
}
// Fenêtres entre les rayons
export function windows(c, rIn, rOut, spokes, width, from = 0.3) {
  return Array.from({ length: spokes }, (_, i) => {
    const a = from + (i / spokes) * TAU;
    const b = from + ((i + 1) / spokes) * TAU;
    const arc = (r, a0, a1) => Array.from({ length: 9 }, (_, j) => polar(c, r, a0 + ((a1 - a0) * j) / 8));
    return [...arc(rOut, a + width / rOut / 2, b - width / rOut / 2), ...arc(rIn, b - width / rIn / 2, a + width / rIn / 2)];
  });
}
