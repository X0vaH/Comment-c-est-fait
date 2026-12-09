// Formes partagées par les modules de la tour.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";

const AXES = { x: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], y: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], z: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] };
export const frame = (axis, o) => G.frameOf(o, ...AXES[axis]);

// Lignes tracées d'un bord à l'autre d'une face.
export const lines = (ctx, pairs, tone = "faint") => ctx.Ln(pairs.map(([a, b]) => k.segment(a, b, ctx.P)).join(""), { tone });
export const range = (a, b, step) => Array.from({ length: Math.floor((b - a) / step + 1e-6) + 1 }, (_, i) => a + i * step);

// Ventilateur carré : cadre, anneau, moyeu et pales. a = coin minimal [x, y, z], t = épaisseur le long de axis.
export function fan(ctx, id, axis, a, size, t, owner) {
  const { P, S, Ln, Dots, at, put, box } = ctx;
  const i = { x: 0, y: 1, z: 2 }[axis];
  const [j, m] = [0, 1, 2].filter((n) => n !== i);
  const pt = (s, u, v) => { const p = [0, 0, 0]; p[i] = a[i] + s; p[j] = a[j] + u; p[m] = a[m] + v; return p; };
  const w = size * 0.07;
  const bar = (u0, v0, u1, v1) => box(id, pt(0, u0, v0), pt(t, u1, v1), { tone: "mid", r: 0.4, steps: 2, bevel: 0.2, owner });
  bar(0, 0, size, w);
  bar(0, w, w, size - w);
  bar(size - w, w, size, size - w);
  bar(0, size - w, size, size);
  const F = frame(axis, pt(0, size / 2, size / 2));
  const out = size / 2 - w;
  const hub = size * 0.15;
  put(id, pt(t / 2, size / 2, size / 2), Ln(G.circleOf(F, t * 0.55, out, P) + G.circleOf(F, t * 0.55, hub, P), { tone: "lo" }) + Ln(G.spokesOf(F, t * 0.55, hub, out, 9, P, { sweep: 0.55 }), { tone: "mid" }) + S(G.disc(t * 0.25, t * 0.85, hub, F, P), { tone: "hi" }), [A.disc(F, t * 0.25, t * 0.85, hub), A.disc(F, t * 0.5, t * 0.6, out)], { owner });
}
