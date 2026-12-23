// Formes propres à la locomotive : volumes faits de prismes convexes (coques coupées, plaques), disques et barres.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";

const O = [0, 0, 0];
const FRAMES = { x: G.frameOf(O, [1, 0, 0], [0, 1, 0], [0, 0, 1]), y: G.frameOf(O, [0, 1, 0], [1, 0, 0], [0, 0, 1]), z: G.frameOf(O, [0, 0, 1], [1, 0, 0], [0, 1, 0]) };
const point = (axis, s, [u, v]) => (axis === "x" ? [s, u, v] : axis === "y" ? [u, s, v] : [u, v, s]);
const rad = (deg) => (deg * Math.PI) / 180;

export const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const prismX = (poly, x0, x1) => ({ axis: "x", poly, s0: x0, s1: x1 });
export const prismY = (poly, y0, y1) => ({ axis: "y", poly, s0: y0, s1: y1 });
export const prismZ = (poly, z0, z1) => ({ axis: "z", poly, s0: z0, s1: z1 });
export const block = ([x0, y0, z0], [x1, y1, z1]) => prismY(rect(x0, z0, x1, z1), y0, y1);
export const circle = (u, v, r, n = 24, from = 0) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(from + (i / n) * Math.PI * 2), v + r * Math.sin(from + (i / n) * Math.PI * 2)]);
// Enveloppe convexe de deux cercles (bielles, biellettes)
export const link = (a, ra, b, rb) => G.hullOf([...circle(a[0], a[1], ra, 20), ...circle(b[0], b[1], rb, 20)]);

// Coque : secteur d'anneau autour d'un axe parallèle à x, en douves convexes. Angles en degrés, 0 = vers +y, 90 = haut.
export function arc({ x0, x1, r0, r1 = r0, t, a0, a1, y = 0, z, step = 7.5, len = 12 }) {
  const out = [];
  const nx = Math.max(1, Math.ceil((x1 - x0) / len));
  const na = Math.max(1, Math.ceil((a1 - a0) / step - 1e-6));
  for (let i = 0; i < nx; i++) {
    const s0 = x0 + ((x1 - x0) * i) / nx;
    const s1 = x0 + ((x1 - x0) * (i + 1)) / nx;
    const ra = r0 + ((r1 - r0) * i) / nx;
    const rb = r0 + ((r1 - r0) * (i + 1)) / nx;
    for (let j = 0; j < na; j++) {
      const b0 = rad(a0 + ((a1 - a0) * j) / na);
      const b1 = rad(a0 + ((a1 - a0) * (j + 1)) / na);
      const p = (rr, b) => [y + rr * Math.cos(b), z + rr * Math.sin(b)];
      const ring = (r) => [p(r - t, b0), p(r, b0), p(r, b1), p(r - t, b1)];
      out.push({ ...prismX(ring((ra + rb) / 2), s0, s1), ...(ra === rb ? {} : { flare: [ring(ra), ring(rb)] }) });
    }
  }
  return out;
}

// Tracé d'un arc sur une coque (cerclage, filet) : seulement la partie tournée vers le regard.
export function bandLine(ctx, x, r, z, a0, a1, className = "lining") {
  const { at, Ln, V } = ctx;
  let d = "";
  let run = [];
  const flush = () => {
    if (run.length > 1) d += k.pathOf(run);
    run = [];
  };
  for (let i = 0; i <= 48; i++) {
    const b = rad(a0 + ((a1 - a0) * i) / 48);
    if (Math.cos(b) * V[1] + Math.sin(b) * V[2] > -0.02) run.push(at([x, r * Math.cos(b), z + r * Math.sin(b)]));
    else flush();
  }
  flush();
  return Ln(d, { className, tone: "lo" });
}

// Dessine des prismes convexes en une seule pièce : faces visibles de l'arrière vers l'avant, arêtes vives seulement,
// faces de coupe (cut) teintées à part. La forme vraie (shapes) sert à l'ordre de peinture et à l'audit.
export function solid(ctx, id, prisms, { tone = "hi", cut = null, extra = "", under = "", owner, bias = 0, ref, shapes } = {}) {
  const { P, V, at, put } = ctx;
  const light = G.lightOf(P);
  const faces = new Map();
  for (const { axis, poly, flare, s0, s1 } of prisms) {
    const [from, to] = flare ?? [poly, poly]; // coque conique : rayon différent aux deux bouts
    const low = from.map((p) => point(axis, s0, p));
    const high = to.map((p) => point(axis, s1, p));
    const all = [...low, ...high];
    const mid = [0, 1, 2].map((i) => all.reduce((a, p) => a + p[i], 0) / all.length);
    const list = [low, high, ...poly.map((_, j) => [low[j], low[(j + 1) % poly.length], high[(j + 1) % poly.length], high[j]])];
    for (const pts of list) {
      const c = [0, 1, 2].map((i) => pts.reduce((a, p) => a + p[i], 0) / pts.length);
      let n = G.cross3(G.sub3(pts[1], pts[0]), G.sub3(pts[2], pts[0]));
      if (G.len3(n) < 1e-9) continue;
      n = G.unit3(n);
      if (G.dot3(n, G.sub3(c, mid)) < 0) n = G.mul3(n, -1);
      const key = pts.map((p) => p.map((v) => v.toFixed(2)).join(",")).sort().join(";");
      if (faces.has(key)) faces.delete(key); // face commune à deux prismes : intérieure
      else faces.set(key, { pts, n, c });
    }
  }
  const seen = [...faces.values()].filter((f) => G.dot3(f.n, V) > 1e-6).sort((a, b) => G.dot3(a.c, V) - G.dot3(b.c, V));
  const edgeKey = (a, b) => [a, b].map((p) => p.map((v) => v.toFixed(2)).join(",")).sort().join("|");
  const edges = new Map();
  for (const f of seen) f.pts.forEach((p, i) => {
    const key = edgeKey(p, f.pts[(i + 1) % f.pts.length]);
    if (!edges.has(key)) edges.set(key, []);
    edges.get(key).push(f.n);
  });
  const paths = seen.map((f) => {
    const flat = f.pts.map(at);
    let area = 0;
    flat.forEach(([x, y], i) => {
      const [u, v] = flat[(i + 1) % flat.length];
      area += x * v - u * y;
    });
    return { f, flat: area < 0 ? [...flat].reverse() : flat, raw: flat };
  });
  const all = paths.map((p) => k.pathOf(p.flat, true)).join("");
  let svg = `<path class="iso-fill" d="${all}"/>`;
  for (const { f, flat, raw } of paths) {
    const d = k.pathOf(flat, true);
    const shade = G.bandOf(G.dot3(f.n, light));
    const isCut = cut?.(f);
    svg += isCut ? `<path class="cutface" d="${d}"/>` : shade >= 4 ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${shade}" d="${d}"/>`;
    let e = "";
    f.pts.forEach((p, i) => {
      const next = (i + 1) % f.pts.length;
      const list = edges.get(edgeKey(p, f.pts[next]));
      if (list.length === 1 || list.some((n) => G.dot3(n, f.n) < 0.92)) e += k.pathOf([raw[i], raw[next]]);
    });
    if (e) svg += `<path class="iso-line iso-edge" data-tone="${isCut ? "hi" : tone}" d="${e}"/>`;
  }
  const real = shapes ?? prisms.map((p) => A.prism(FRAMES[p.axis], p.poly, p.s0, p.s1));
  const c = ref ?? [0, 1, 2].map((i) => seen.reduce((a, f) => a + f.c[i], 0) / (seen.length || 1));
  return put(id, c, `<g class="iso-solid">${under}${svg}${typeof extra === "function" ? extra() : extra}</g>`, real, { owner, bias });
}

// Disque ou cylindre d'axe y (roues, manetons), x (tampons, cylindres) ou z (cheminée).
export function drum(ctx, id, axis, c, profile, opts = {}) {
  const a = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis];
  const F = G.frameAlong(c, a);
  return ctx.turned(id, F, profile, opts);
}
export const cyl = (ctx, id, axis, c, r, s0, s1, opts) => drum(ctx, id, axis, c, [[s0, r], [s1, r]], opts);

// Texte peint sur une face : « side » (face +y, lue de l'arrière vers l'avant) ou « front » (face +x).
export function paint(ctx, at, text, size, face = "side", spacing = 0.04) {
  const m = k.sideMatrix([at[0], at[1]], at[2], ctx.P, face === "side" ? "left" : "right");
  return `<text transform="${m}" font-size="${size}" text-anchor="middle" fill="#e3b04b" font-family="Georgia,serif" font-weight="700" letter-spacing="${spacing}em" pointer-events="none">${text}</text>`;
}
// Contour fermé sur une face perpendiculaire à y.
export const onSide = (ctx, pts, y) => k.pathOf(pts.map(([x, z]) => ctx.at([x, y, z])), true);
