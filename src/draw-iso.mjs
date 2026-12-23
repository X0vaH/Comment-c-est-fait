// Figure isométrique (tout sujet sans PANELS) : kit, ordre de peinture mesuré et audit.
// drawIso({ theme, dir, model, modules }) : modules = modules de géométrie importés, dans l'ordre de model.GEOMETRY.
import * as k from "../kit/iso-kit.mjs";
import * as A from "../kit/audit.mjs";
import { makeCtx } from "./ctx.mjs";

// Centre d'un point ou d'une liste de points
const mean = (pts) => pts.reduce((a, p) => a.map((v, i) => v + p[i] / pts.length), [0, 0, 0]);

export function drawIso({ theme, dir, model, modules }) {
  const { FIGURE } = model;
  const ctx = makeCtx({ theme, dir, model });
  const { W, H, P, R, Ln, used, SYSTEMS, SYSINFO, PARTS, SHEETS, PISTONS, SPIN, MOVERS } = ctx;
  // L'ordre d'appel (GEOMETRY, model.mjs) fixe les noms (R.nameFor) et l'ordre des éléments : ne pas le changer.
  for (const system of modules) system.build(ctx);

  // ---------- Ordre de peinture mesuré, puis rendu ----------
  console.time("settle");
  A.settle(R, P);
  console.timeEnd("settle");
  R.items.sort((a, b) => a.key - b.key);

  // ---------- Centre d'un élément (instances) ----------
  const at3 = (s) => {
    if (s.o) return s.o;
    if (s.points) return mean(s.points);
    const flat = s.poly[0].length === 3;
    const c = mean(s.poly.map((p) => (flat ? p : [p[0], p[1], 0])));
    if (flat) return c;
    const h = ((s.s0 ?? 0) + (s.s1 ?? 0)) / 2;
    return [0, 1, 2].map((i) => s.F.o[i] + s.F.u[i] * c[0] + s.F.v[i] * c[1] + s.F.a[i] * h);
  };

  const PAINT = model.PAINT ?? {}; // couleur vraie d'une pièce (page.css, data-paint)
  const one = nearestInstance(R.items, ctx, model.WHOLE);
  const groups = R.items.map((item) => `<g class="it" data-p="${item.piece}" data-n="${item.name}"${one.has(item) ? " data-one" : ""}${PAINT[item.piece] ? ` data-paint="${PAINT[item.piece]}"` : ""}${item.tag ? " " + item.tag : ""}>${item.svg}</g>`);

  const footprint = FIGURE.footprint;
  const halo = `<path class="iso-halo" d="${k.haloOf(footprint, -2, 2, P)}"/>`;
  const ground = Ln(k.planOutline(footprint, 0, P, 10), { tone: "faint" });

  const svg = k.figureSvg({ width: W, height: H, label: FIGURE.label, body: [halo, ground, `<g class="car">${groups.join("")}</g>`] });
  return { svg, SYSTEMS, SYSINFO, PARTS, SHEETS, used, PISTONS, SPIN, MOVERS, audit: { R, P } };

  // ---------- Fiche : une seule instance des pièces en plusieurs exemplaires ----------
  // Une pièce a plusieurs instances quand ses éléments sont tous hors de l'axe et que chaque élément du côté le moins
  // garni a son reflet en y de l'autre côté (à 8 unités près), puis, d'un même côté, se répartissent sur les deux essieux. La fiche isole l'instance la plus proche de
  // l'observateur (plus grande clé de peinture : avant gauche). Les pièces de `whole` (model.WHOLE : plancher, banquette, durites…) restent entières.
  function nearestInstance(items, { FA, RA }, whole = []) {
    const WHOLE = new Set(whole);
    const byPart = new Map();
    for (const item of items) {
      if (!byPart.has(item.piece)) byPart.set(item.piece, []);
      byPart.get(item.piece).push({ item, p: mean(item.shapes.map(at3)) });
    }
    const best = (groups) => groups.reduce((a, b) => (Math.max(...b.map((e) => e.item.key)) > Math.max(...a.map((e) => e.item.key)) ? b : a));
    const out = new Set();
    for (const [id, list] of byPart) {
      if (list.length < 2 || WHOLE.has(id)) continue;
      let pick = list;
      const left = list.filter((e) => e.p[1] > 8), right = list.filter((e) => e.p[1] < -8);
      const [few, many] = left.length <= right.length ? [left, right] : [right, left];
      const mirror = few.length && left.length + right.length === list.length && few.every((a) => many.some((b) => Math.abs(a.p[0] - b.p[0]) < 8 && Math.abs(a.p[1] + b.p[1]) < 8));
      if (mirror) pick = best([left, right]);
      const front = pick.filter((e) => Math.abs(e.p[0] - FA) < 25), rear = pick.filter((e) => Math.abs(e.p[0] - RA) < 25);
      if (front.length && rear.length && front.length + rear.length === pick.length) pick = best([front, rear]);
      if (pick.length < list.length) for (const e of pick) out.add(e.item);
    }
    return out;
  }
}
