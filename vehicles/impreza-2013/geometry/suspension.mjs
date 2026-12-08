// Suspension et direction.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";
import { SWAY } from "../model.mjs";

export function build(ctx) {
  const { TAU, FA, P, at, S, Ln, TOWARD, put, box, cylV, turned, ringAt, discAt, slabRing, ball, rod, route, coilV, FLOOR_TOP } = ctx;
  const upright = (x, y) => G.frameOf([x, y, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  // Forme enregistrée des brins avant d'un ressort : la demi-coquille tournée vers le regard, pour que la butée reste dedans.
  function frontShell(x, y, r, z0, z1) {
    const mid = Math.atan2(TOWARD[1], TOWARD[0]);
    const arc = (radius) => Array.from({ length: 13 }, (_, i) => [radius * Math.cos(mid + (i / 12 - 0.5) * Math.PI), radius * Math.sin(mid + (i / 12 - 0.5) * Math.PI)]);
    return A.prism(upright(x, y), [...arc(r + 0.3), ...arc(r - 0.3).reverse()], z0, z1);
  }
  for (const s of [-1, 1]) {
    // Avant : jambe MacPherson (corps, coupelle basse, ressort, tige) sur le porte-moyeu
    const sx = FA;
    const sy = s * 58;
    // Coupelle basse à z 50, ressort de 256 mm autour du corps d'amortisseur
    const c = coilV(sx, sy, 6.2, 52.2, 77.8, 6.5);
    put("strut", [sx, sy, 60], S(k.cylinder(sx, sy, 3, 41.6, 8.4, P, 20), { tone: "hi" }) + S(k.cylinder(sx, sy, 7, 50, 2, P, 28), { tone: "mid" }) + Ln(c.back, { tone: "lo" }) + S(k.cylinder(sx, sy, 3, 52, 8, P, 20), { tone: "hi" }) + S(k.cylinder(sx, sy, 1.2, 60, 10, P, 12), { tone: "hi" }), [A.cylinder(sx, sy, 3, 41.6, 18.4), A.cylinder(sx, sy, 7, 50, 2), A.cylinder(sx, sy, 1.2, 60, 10)], { owner: `strut${s}` });
    // Butée d'amortisseur autour de la tige, sous la coupelle
    ringAt("bumpstop", G.frameOf([sx, sy, 70], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 6, 1.25, 3, { tone: "mid", owner: `strut${s}` });
    discAt("strut", upright(sx, sy), 76, 78, 1.2, { owner: `strut${s}` });
    put("strut", [sx, sy, 65], Ln(c.front, { tone: "hi" }), [frontShell(sx, sy, 6.2, 52, 78)], { bias: 8, owner: `strut${s}` });
    put("mount", [sx, sy, 80], S(k.cylinder(sx, sy, 7, 78, 2, P, 28), { tone: "mid" }) + S(k.cylinder(sx, sy, 5, 80, 2, P, 24), { tone: "mid" }), [A.cylinder(sx, sy, 7, 78, 2), A.cylinder(sx, sy, 5, 80, 2)], { owner: `strut${s}` });
    // Bras inférieur triangulé du berceau au porte-moyeu
    const arm = [[106.5, 16], [113.5, 16], [138.06, 54], [131.06, 54]].map(([px, py]) => [px, s * py]);
    slabRing("arm", s > 0 ? arm : arm.slice().reverse(), 21, FLOOR_TOP, { tone: "mid" });
    // Arrière : amortisseur et ressort, bras inférieurs, bras supérieur
    const rx = -131;
    const ry = s * 58;
    // Ressort arrière de 180 mm entre coupelle basse (z 52) et coupelle haute
    const rc = coilV(rx, ry, 6, 54, 72, 6);
    put("shock", [rx, ry, 56], S(k.cylinder(rx, ry, 2.4, 41.6, 10.4, P, 18), { tone: "hi" }) + S(k.cylinder(rx, ry, 6, 52, 2, P, 24), { tone: "mid" }) + Ln(rc.back, { tone: "lo" }) + S(k.cylinder(rx, ry, 1, 54, 12, P, 10), { tone: "hi" }), [A.cylinder(rx, ry, 2.4, 41.6, 10.4), A.cylinder(rx, ry, 6, 52, 2), A.cylinder(rx, ry, 1, 54, 12)], { owner: `shock${s}` });
    ringAt("bumpstop", G.frameOf([rx, ry, 66], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 5, 1.05, 2.8, { tone: "mid", owner: `shock${s}` });
    discAt("shock", upright(rx, ry), 71, 72, 1, { owner: `shock${s}` });
    put("shock", [rx, ry, 63], Ln(rc.front, { tone: "hi" }), [frontShell(rx, ry, 6, 54, 72)], { bias: 8, owner: `shock${s}` });
    put("shock", [rx, ry, 73], S(k.cylinder(rx, ry, 6, 72, 2, P, 24), { tone: "mid" }), [A.cylinder(rx, ry, 6, 72, 2)], { owner: `shock${s}` });
    // Bague du bras inférieur avant, au berceau (schématique)
    cylV("bush", 110, s * 19, 2.4, FLOOR_TOP, 26, { tone: "hi", seg: 18 });
    for (const [x0, x1] of [[-134, -131.6], [-124.4, -122]]) box("lower", [x0, s * 42, 30], [x1, s * 54, 35], { tone: "mid", r: 0.6, steps: 2 });
    box("upper", [-126, s * 52, 41.6], [-122, s * 58.5, 44], { tone: "mid", r: 0.6, steps: 2 });
  }
  // Barres stabilisatrices : U rigide, deux paliers fixés aux longerons, deux chapes en bout de barre
  // et deux biellettes verticales qui descendent sur le dessus du bras inférieur.
  // Options (unités du dessin, 1 = 10 mm) : r rayon de barre ; x, z position de la partie transversale ;
  // yEnd |y| des bras du U ; xEnd x de la face de chape où la barre se termine ; bend rayon de cintrage / r ;
  // bush [|y|0, |y|1] des paliers, bushX / bushZ leur étendue ; eye { x, h (demi-largeur en y), z } de la chape ;
  // link z d'appui de la biellette sur le bras.
  function swayBar(id, { r, x, z, yEnd, xEnd, bend, bush, bushX, bushZ, eye, link }) {
    const pts = [[xEnd, -yEnd, z], [x, -yEnd, z], [x, yEnd, z], [xEnd, yEnd, z]];
    const line = G.fillet(pts, r * bend, 10, { P, tube: r });
    // Distances le long du tracé où la barre traverse les paliers
    const along = [0];
    for (let i = 1; i < line.length; i++) along.push(along[i - 1] + G.len3(G.sub3(line[i], line[i - 1])));
    const cross = (y) => {
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1][1], line[i][1]];
        if ((a - y) * (b - y) <= 0 && a !== b) return along[i - 1] + ((y - a) / (b - a)) * (along[i] - along[i - 1]);
      }
      throw new Error("palier hors tracé");
    };
    const gaps = [[-bush[1], -bush[0]], [bush[0], bush[1]]].map(([y0, y1]) => [cross(y0), cross(y1)]);
    for (const s of [-1, 1]) box("bush", [bushX[0], s * bush[0], bushZ[0]], [bushX[1], s * bush[1], bushZ[1]], { tone: "hi", r: 0.4, steps: 2, owner: `${id}Bar` });
    route(id, `${id}Bar`, line, r, { tone: "hi", raw: true, gaps, maxLength: 8 });
    for (const s of [-1, 1]) {
      box(id, [eye.x[0], s * (yEnd - eye.h), eye.z[0]], [eye.x[1], s * (yEnd + eye.h), eye.z[1]], { tone: "mid", r: 0.4, steps: 2, owner: `${id}Eye${s}` });
      const lx = (eye.x[0] + eye.x[1]) / 2;
      route("swlink", `${id}Link${s}`, [[lx, s * yEnd, eye.z[0]], [lx, s * yEnd, link]], 0.5, { tone: "mid" });
    }
  }
  // Avant : derrière la crémaillère, paliers suspendus sous les longerons contre les pattes du berceau, bras du U vers l'avant ; biellettes de 80 mm sur les bras inférieurs
  swayBar("swayF", { r: SWAY.front, x: 115.8, z: 33, yEnd: 50, xEnd: 130, bend: 3, bush: [41, 45], bushX: [114, 117.6], bushZ: [31.6, 42], eye: { x: [130, 132.8], h: 1.5, z: [31.6, 34.4] }, link: FLOOR_TOP });
  // Arrière : derrière le différentiel, au-dessus des longerons qui portent les paliers ; biellettes de 92 mm sur les bras inférieurs arrière
  swayBar("swayR", { r: SWAY.rear, x: -152, z: 45.5, yEnd: 53, xEnd: -134.6, bend: 5, bush: [46, 50], bushX: [-154, -150], bushZ: [44, 47.4], eye: { x: [-134.6, -131], h: 1.4, z: [44.2, 47] }, link: 35 });
  // Direction : crémaillère, soufflets, biellettes, pignon, arbre intermédiaire, colonne, volant
  {
    const F = G.frameOf([119, -40, 28], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    turned("rack", F, [[0, 2.2], [62, 2.2], [62, 4], [74, 4], [74, 2.2], [80, 2.2]], { tone: "hi", inner: G.arcOf(F, 68, 4, P) });
    cylV("rack", 119, 28, 1.6, 32, 36, { tone: "mid", seg: 14 });
    ball("rack", [119, 28, 37.6], 1.6, { tone: "mid" });
    for (const s of [-1, 1]) {
      turned("rboot", G.frameOf([119, s * 40, 28], [0, s, 0], [1, 0, 0], [0, 0, 1]), [[0, 2.2], [1, 3, 1], [3, 2.4, 1], [5, 3, 1], [6, 2.2]], { tone: "mid" });
      const end = [130.9, s * 58, 30];
      rod("tie", [119, s * 46, 28], end, 0.9, { from: 0.9, to: 1.6 });
      ball("tieend", end, 1.6);
    }
    // Colonne : volant → cardan au tablier (passe-cloison) → arbre intermédiaire → pignon
    const GA = [98.4, 34, 44];
    const GB = [104.6, 34, 44];
    ball("column", GA, 1.6, { tone: "mid" });
    ball("column", GB, 1.6, { tone: "mid" });
    rod("column", GB, [119, 28, 37.6], 1.1, { from: 1.6, to: 1.6 });
    const HUB = [62, 34, 74];
    const axis = G.unit3(G.sub3(GA, HUB));
    const SW = G.frameAlong(HUB, axis);
    const L = G.len3(G.sub3(GA, HUB));
    turned("column", SW, [[1.6, 1.3], [L - 1.6, 1.3]], { tone: "hi" });
    const spokes = [0, 1, 2].map((i) => [[1.6, 6.5], [1.2, 15]].map(([sa, r]) => G.pointOf(SW, sa, r, Math.PI / 2 + (i * TAU) / 3)));
    put("wheelS", HUB, S(G.ringBand(-1.2, 1.2, 15, 18, SW, P), { tone: "hi" }) + Ln(spokes.map(([p0, p1]) => k.pathOf([at(p0), at(p1)])).join(""), { tone: "hi" }) + S(G.disc(-1.6, 1.6, 6.5, SW, P), { tone: "mid" }), [A.ring(SW, -1.2, 1.2, 15, 18), A.disc(SW, -1.6, 1.6, 6.5), ...spokes.map((pts) => A.tube(pts, 0.8))], { owner: "wheelS" });
  }
}
