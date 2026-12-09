// Planches à plat (corps humain et autres créations non isométriques) : silhouettes côte à côte, une couche par planche.
// Un module de geometry/ exporte build(g). Coordonnées d'une planche : x = 0 au centre, y de 0 (haut) à 560 (bas).
// mirror : l'élément existe des deux côtés ; le premier tracé (celui des points donnés) est isolé dans sa fiche.
import * as k from "../kit/iso-kit.mjs";
import { loadParts } from "./ctx.mjs";

const n = (v) => Math.round(v * 10) / 10;
// Courbe lisse (Catmull-Rom → Bézier) passant par les points ; un point marqué [x, y, 1] reste un angle vif.
export function smooth(points, closed = true) {
  const at = (i) => (closed ? points[(i + points.length) % points.length] : points[Math.max(0, Math.min(points.length - 1, i))]);
  let d = `M${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + (closed ? "Z" : "");
}
const flip = (points) => points.map(([x, y, c]) => [-x, y, c]);
const oval = (cx, cy, rx, ry, turn = 0) => {
  const a = (turn * Math.PI) / 180;
  return Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2;
    const [x, y] = [rx * Math.cos(t), ry * Math.sin(t)];
    return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  });
};

export function drawPlan({ dir, model, modules }) {
  const { PANELS, CELL, SILHOUETTE, FIGURE } = model;
  const { SYSINFO, SYSTEMS, PARTS, SHEETS } = loadParts(dir);
  const used = new Set();
  const layers = Object.fromEntries(Object.keys(PANELS).map((key) => [key, []]));
  let panel = null;
  let count = 0;

  function add(id, tag, mirror, draw) {
    if (!PARTS[id]) throw new Error("pièce inconnue " + id);
    const first = !used.has(id);
    used.add(id);
    for (const side of mirror ? [false, true] : [false]) {
      layers[panel].push(`<g class="it" data-p="${id}" data-n="${id}.${count++}"${mirror && first && !side ? " data-one" : ""}><path class="${tag}" ${draw(side)}/></g>`);
    }
  }
  const g = {
    on(key) {
      if (!layers[key]) throw new Error("planche inconnue " + key);
      panel = key;
    },
    // Surface fermée ; kind : couleur (page/body.css)
    shape(id, points, { kind = "mus", mirror = false } = {}) {
      add(id, `b-fill b-${kind}`, mirror, (side) => `d="${smooth(side ? flip(points) : points)}"`);
    },
    oval(id, cx, cy, rx, ry, { turn = 0, ...opts } = {}) {
      g.shape(id, oval(cx, cy, rx, ry, turn), opts);
    },
    // Trait épais : os longs, vaisseaux, nerfs, conduits
    line(id, points, width, { kind = "bone", mirror = false } = {}) {
      add(id, `b-line b-${kind}`, mirror, (side) => `d="${smooth(side ? flip(points) : points, false)}" stroke-width="${width}"`);
    },
  };
  for (const module of modules) module.build(g);

  const [cw, ch] = CELL;
  const cols = model.COLUMNS;
  const keys = Object.keys(PANELS);
  const width = cols * cw;
  const height = Math.ceil(keys.length / cols) * ch;
  const body = keys.map((key, i) => {
    const { fr, en, silhouette = true } = PANELS[key];
    const x = (i % cols) * cw + cw / 2;
    const y = Math.floor(i / cols) * ch + 62;
    const back = silhouette ? SILHOUETTE.map((points) => `<path class="b-skin" d="${smooth(points)}"/>`).join("") : "";
    return `<g transform="translate(${x} ${y})"><text class="b-title" y="-16">${fr}</text><text class="b-sub" y="-4">${en}</text>${back}${layers[key].join("")}</g>`;
  });
  const svg = k.figureSvg({ width, height, label: FIGURE.label, body: [`<g class="car">${body.join("")}</g>`] });
  return { svg, SYSTEMS, SYSINFO, PARTS, SHEETS, used };
}
