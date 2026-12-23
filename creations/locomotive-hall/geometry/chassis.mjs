// Longerons, entretoises, bogie, tablier, garde-roues, traverse, tampons, sablières, marchepieds, contrôle automatique.
import * as k from "../../../kit/iso-kit.mjs";
import { block, cyl, drum, paint, prismY, solid } from "./outils.mjs";
import { DRIVERS } from "./roues.mjs";

export function build(ctx) {
  const { box, rod, at, Ln, screws } = ctx;
  // Longerons (ouverture entre les 2e et 3e roues : on voit la distribution)
  for (const y of [-14, 13]) {
    const open = y > 0;
    const plate = (x0, x1, z0 = 17, z1 = 35.4) => solid(ctx, "frames", [block([x0, y, z0], [x1, y + 1, z1])], { owner: "frame" });
    plate(-66, 20);
    plate(20, 68);
    if (open) {
      plate(68, 96, 17, 23);
      plate(68, 72, 23, 35.4);
      plate(96, 100, 23, 35.4);
      plate(72, 96, 35, 35.4);
    } else plate(68, 100);
    plate(100, 150);
    plate(150, 222);
  }
  for (const x of [-60, -30, 30, 134, 196]) solid(ctx, "stretchers", [block([x, -13, 24], [x + 3, 13, 30])], { owner: "frame" });

  // Bogie : longerons, pivot, ressorts
  for (const y of [-16, 14]) solid(ctx, "bogieFrame", [block([141, y, 8.6], [210, y + 2, 16])], { owner: "bogie", ref: [175, y + 2, 12] });
  solid(ctx, "bogieFrame", [block([170, -14, 11], [180, 14, 15])], { owner: "bogie" });
  cyl(ctx, "bogiePivot", "z", [175, 0, 0], 4.5, 15, 24, { tone: "hi", owner: "bogie" });
  solid(ctx, "springs", [prismY([[162, 6.4], [188, 6.4], [184, 8.6], [166, 8.6]], 16, 18)], { owner: "bogie" });
  for (const x of [148.65, 202]) box("axleboxes", [x - 3, 16, 8.4], [x + 3, 17, 14.4], { tone: "mid", r: 0.5, steps: 2, owner: "bogie" });

  // Tablier : bande extérieure (les roues passent à l'intérieur) et retombée
  const deck = [[-62, -27], [-27, 20], [20, 68], [68, 96], [96, 128], [128, 159], [159, 190], [190, 222]];
  for (const [x0, x1] of deck) {
    // Au-dessus du cylindre coupé, le tablier est retiré aussi : on voit la chapelle du tiroir.
    if (x0 !== 159) {
      solid(ctx, "footplate", [block([x0, 22.2, 35.4], [x1, 30.2, 36.5])], { owner: "deck", bias: 300 });
      solid(ctx, "footplate", [block([x0, 29, 34.4], [x1, 30.2, 35.4])], { owner: "deck", bias: 300, extra: () => Ln(k.segment([x0, 30.2, 34.8], [x1, 30.2, 34.8], ctx.P), { className: "lining" }) });
    }
    solid(ctx, "footplate", [block([x0, -30.2, 35.4], [x1, -22.2, 36.5])], { owner: "deck" });
  }
  for (const [x0, x1] of [[-62, -26], [190, 222]]) solid(ctx, "footplate", [block([x0, -22.2, 35.4], [x1, 22.2, 36.5])], { owner: "deck" });
  solid(ctx, "footplate", [block([128, 14, 35.4], [147, 22.2, 36.5])], { owner: "deck" });

  // Garde-roues : plaque de face et couvercle cintré
  DRIVERS.forEach((x) => {
    const R = 24.6;
    const a0 = Math.asin((36.5 - 22.86) / R);
    const pts = (r, i, n) => { const a = a0 + ((Math.PI - 2 * a0) * i) / n; return [x + r * Math.cos(a), 22.86 + r * Math.sin(a)]; };
    const face = Array.from({ length: 17 }, (_, i) => pts(R, i, 16));
    const cover = Array.from({ length: 16 }, (_, i) => prismY([pts(R - 0.7, i, 16), pts(R, i, 16), pts(R, i + 1, 16), pts(R - 0.7, i + 1, 16)], 16, 21.4));
    solid(ctx, "splashers", cover, { owner: "deck", ref: [x, 19, 45] });
    solid(ctx, "splashers", [prismY(face, 21.4, 22.2)], { owner: "deck", ref: [x, 22.2, 40], extra: () => Ln(k.pathOf(Array.from({ length: 17 }, (_, i) => { const [px, pz] = pts(R - 1.2, i, 16); return at([px, 22.2, pz]); })), { className: "lining" }) });
  });
  solid(ctx, "nameplate", [block([38.5, 22.2, 39.2], [70.8, 22.9, 44])], { owner: "deck", bias: 2, extra: () => paint(ctx, [54.65, 23, 40.4], "HINDERTON HALL", 3.4) });

  // Traverse avant, tampons, attelage, boyau de frein
  solid(ctx, "bufferBeam", [block([222, -32, 22], [226, 32, 36.5])], { owner: "beam", extra: () => paint(ctx, [226.1, -11.5, 29], "5900", 6.4, "front") + screws([-28, -8, 8, 28].map((y) => [226, y, 33.5]), 0.8) });
  for (const y of [-22, 22]) {
    drum(ctx, "buffers", "x", [0, y, 28], [[226, 4], [228, 4], [228, 2.2], [237.6, 2.2]], { tone: "hi", owner: "beam" });
    drum(ctx, "buffers", "x", [0, y, 28], [[237.6, 6], [240, 6]], { tone: "hi", owner: "beam" });
  }
  solid(ctx, "coupling", [block([226, -1.2, 25], [231, 1.2, 29.5]), block([231, -1.2, 22], [233, 1.2, 29.5])], { owner: "beam" });
  rod("brakePipe", [226, 9, 25], [230, 9, 25], 1, { owner: "beam" });
  rod("brakePipe", [229.4, 9, 23.9], [231, 10, 17], 1.1, { owner: "beam", bias: 2 });
  // Conduite générale le long du longeron et boyau arrière
  rod("brakePipe", [-66, 14.7, 31], [66, 14.7, 31], 0.7, { owner: "frame" });
  rod("brakePipe", [100, 14.7, 31], [140, 14.7, 31], 0.7, { owner: "frame" });
  rod("brakePipe", [-66, 14.7, 31], [-72, 15, 26], 1, { owner: "frame" });

  // Sablières (avant et arrière) et leurs tuyaux
  for (const [x0, x1, tip] of [[132.5, 141, 130], [-38, -30, -28.5]]) {
    solid(ctx, "sandboxes", [block([x0, 16.6, 26.5], [x1, 21.5, 35.4])], { owner: "sand" });
    rod("sandPipes", [(x0 + x1) / 2, 18.6, 26.5], [tip, 18.8, 3], 0.8, { owner: "sand" });
  }
  // Marchepieds sous la cabine et à l'avant
  for (const [x0, x1] of [[-60, -48], [209, 217]]) {
    for (const x of [x0, x1 - 1]) solid(ctx, "steps", [block([x, 29, 9], [x + 1, 30, 35.4])], { owner: "deck" });
    for (const z of [9, 20]) solid(ctx, "steps", [block([x0 + 1, 26.4, z], [x1 - 1, 30.8, z + 1])], { owner: "deck" });
  }
  // Sabot du contrôle automatique des trains
  solid(ctx, "atcShoe", [block([214, 4, 16], [217, 8, 22])], { owner: "beam" });
  solid(ctx, "atcShoe", [prismY([[210, 3], [212, 1.4], [219, 1.4], [221, 3]], 3, 9)], { owner: "beam" });
  rod("atcShoe", [215.5, 6, 3], [215.5, 6, 16], 0.9, { owner: "beam" });
  rod("atcShoe", [215.5, 6, 22], [215.5, 6, 35.4], 0.9, { owner: "beam" });
}
