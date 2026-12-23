// Habillage générique (formes et cotes schématiques autour du mouvement de 37,2 mm) : lunette, glace, carrure, cornes,
// bracelet, joint et fond.
import { AXIS, LAYER } from "../model.mjs";
import { at3, circle, disc, plate, ring, trace } from "./outils.mjs";
import * as k from "../../../kit/iso-kit.mjs";

const O = [0, 0];

export function build(ctx) {
  const { Ln } = ctx;
  const Y = LAYER;
  plate(ctx, "bezel", [circle(O, 111, 72), circle(O, 97, 72)], Y.bezel - 6, Y.bezel + 6, { owner: "bezel" });
  // Glace : disque transparent et deux reflets
  const shine = (r, a0, a1) => k.pathOf(Array.from({ length: 12 }, (_, i) => a0 + ((a1 - a0) * i) / 11).map((a) => at3(ctx, [r * Math.cos(a), r * Math.sin(a)], Y.glass + 3)));
  disc(ctx, "glass", O, 97, Y.glass - 3, Y.glass + 3, { tone: "lo", extra: Ln(shine(84, 1.9, 2.8) + shine(76, 2.05, 2.55), { tone: "faint", free: true }) });

  // Carrure : anneau, avec le tube de couronne à 3 h
  plate(ctx, "caseMiddle", [circle(O, 111, 72), circle(O, 97, 72)], Y.case - 13, Y.case + 13, { owner: "case" });
  ctx.rod("crownTube", [111, Y.case, AXIS], [120, Y.case, AXIS], 6, { owner: "case" });

  // Cornes, barrettes et amorces de bracelet, en haut (12 h) et en bas (6 h)
  for (const way of [1, -1]) {
    for (const side of [1, -1]) {
      const x0 = side * 44;
      const x1 = side * 57;
      const root = way * Math.sqrt(111 * 111 - x1 * x1);
      const pts = [[x0, way * Math.sqrt(111 * 111 - x0 * x0)], [x0, way * 126], [(x0 + x1) / 2, way * 130], [x1, way * 122], [x1, root]];
      plate(ctx, "lugs", [pts], Y.case - 9, Y.case + 9, { owner: "case" });
    }
    ctx.rod("springBars", [-44, Y.case, AXIS + way * 115.8], [44, Y.case, AXIS + way * 115.8], 4, { owner: "case" });
    const z = [way * 122, way * 144];
    const stub = [[-43, z[0]], [43, z[0]], [39, z[1]], [-39, z[1]]];
    const stitch = [-36, 36].map((x) => k.pathOf([at3(ctx, [x, way * 122], Y.case + 7), at3(ctx, [x * 0.91, way * 144], Y.case + 7)])).join("");
    plate(ctx, "strap", [stub], Y.case - 7, Y.case + 7, { owner: "case", extra: `<path class="stitch" d="${stitch}"/>` });
  }

  // Joint et fond
  plate(ctx, "gasket", [circle(O, 103, 72), circle(O, 97, 72)], Y.gasket - 3, Y.gasket + 3, { owner: "gasket" });
  disc(ctx, "caseBack", O, 110, Y.back - 8, Y.back + 2, { owner: "back" });
  ring(ctx, "caseBack", O, 93, 97, Y.back + 2, Y.back + 6, { owner: "back" });
  disc(ctx, "caseBack", O, 84, Y.back + 2, Y.back + 4, { owner: "back", extra: trace(ctx, circle(O, 66, 60), Y.back + 4) + trace(ctx, circle(O, 40, 48), Y.back + 4) });
}
