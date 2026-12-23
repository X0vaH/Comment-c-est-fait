// Tender Collett de 4 000 gallons : châssis extérieur, caisse à eau, charbon, écope, freins.
import * as k from "../../../kit/iso-kit.mjs";
import { block, cyl, drum, paint, prismY, solid, onSide } from "./outils.mjs";
import { wheel, TENDER } from "./roues.mjs";
import { MOTION } from "../model.mjs";

export function build(ctx) {
  const { rod, box, at, Ln, screws, R } = ctx;
  TENDER.forEach((x, i) => wheel(ctx, "tenderWheels", `tender${i + 1}`, x, MOTION.tender, 12));
  // Châssis extérieur : longeron haut, plaques de garde, boîtes et ressorts
  for (const y of [-23.6, 22]) {
    for (const [x0, x1] of [[-226, -176], [-176, -119], [-119, -72]]) solid(ctx, "tenderFrame", [block([x0, y, 28], [x1, y + 1.6, 36.5])], { owner: "tframe", ref: [(x0 + x1) / 2, y + 1.6, 32] });
    for (const x of TENDER) solid(ctx, "tenderFrame", [prismY([[x - 6, 10.5], [x + 6, 10.5], [x + 9, 28], [x - 9, 28]], y, y + 1.6)], { owner: "tframe" });
  }
  for (const x of TENDER) {
    solid(ctx, "axleboxes", [block([x - 3.2, 23.6, 12.4], [x + 3.2, 26, 19])], { owner: "tframe", extra: () => screws([[x, 26, 15.6]], 1.2) });
    solid(ctx, "tenderSprings", [prismY([[x - 11, 22.4], [x - 11, 23.8], [x, 20.6], [x, 19]], 23.6, 25.4), prismY([[x, 19], [x, 20.6], [x + 11, 23.8], [x + 11, 22.4]], 23.6, 25.4), prismY([[x - 11, 23.8], [x - 1, 22], [x + 1, 22], [x + 11, 23.8]], 23.6, 25.4)], { owner: "tframe" });
    for (const dx of [-11, 10]) box("tenderSprings", [x + dx, 23.6, 23.8], [x + dx + 1, 25, 28], { tone: "mid", r: 0.2, steps: 1, owner: "tframe" });
  }
  for (const x of [-222, -180, -118, -76]) solid(ctx, "tenderFrame", [block([x, -22, 29], [x + 3, 22, 34])], { owner: "tframe" });

  // Caisse à eau et plancher avant
  for (const [x0, x1] of [[-226, -175], [-175, -135], [-135, -98]]) solid(ctx, "tank", [block([x0, -29, 36.5], [x1, 29, 61])], { owner: "tank", ref: [(x0 + x1) / 2, 29, 48], extra: () => Ln(k.pathOf([at([x0, 29, 39.4]), at([x1, 29, 39.4])]), { className: "lining" }) + Ln(k.pathOf([at([x0, 29, 58.4]), at([x1, 29, 58.4])]), { className: "lining" }) });
  solid(ctx, "shovelPlate", [block([-98, -24, 36.5], [-72, 24, 44])], { owner: "tank" });
  for (const y of [-29, 27.6]) solid(ctx, "tank", [block([-98, y, 36.5], [-80, y + 1.4, 61])], { owner: "tank" });
  // Parois du soute à charbon, rebord évasé
  for (const y of [-29, 27.8]) {
    solid(ctx, "tenderSides", [block([-176, y, 61], [-130, y + 1.2, 70])], { owner: "tank" });
    solid(ctx, "tenderSides", [prismY([[-130, 61], [-86, 61], [-98, 70], [-130, 70]], y, y + 1.2)], { owner: "tank" });
    solid(ctx, "tenderSides", [block([-224, y, 61], [-176, y + 1.2, 67])], { owner: "tank" });
  }
  solid(ctx, "tenderSides", [block([-226, -29, 61], [-224, 29, 67])], { owner: "tank" });
  solid(ctx, "tenderSides", [block([-178, -27.8, 61], [-176, 27.8, 70])], { owner: "tank" });
  // Charbon : tas dans la soute, débordant sur la plaque de pelletage
  const heap = [[-176, 63], [-162, 73], [-146, 77], [-130, 72], [-112, 68], [-98, 62]];
  solid(ctx, "coal", heap.slice(1).map((p, i) => prismY([[heap[i][0], 61], [p[0], 61], p, heap[i]], -24, 24)), { tone: "mid", owner: "tank", ref: [-137, 10, 70], extra: () => ctx.Dots(Array.from({ length: 150 }, (_, i) => { const x = -172 + ((i * 37) % 71); const y = -22 + ((i * 17) % 44); const top = heap.find((p, j) => j && x <= p[0]); const a = heap[heap.indexOf(top) - 1]; const z = a[1] + ((top[1] - a[1]) * (x - a[0])) / (top[0] - a[0]); return at([x, y, z + 0.3]); }), { size: 1, tone: "mid" }) });
  solid(ctx, "coal", [prismY([[-98, 44], [-84, 44], [-98, 58]], -16, 16)], { tone: "mid", owner: "tank", ref: [-90, 8, 50] });
  // Lettrage
  const crest = onSide(ctx, [[-166.6, 56], [-159.4, 56], [-159.4, 50.5], [-163, 46.8], [-166.6, 50.5]], 29.1);
  solid(ctx, "lettering", [block([-207, 29, 45], [-93, 29.2, 57])], { owner: "tank", bias: 3 });
  const last = R.items[R.items.length - 1];
  last.svg = `<g class="iso-solid">${paint(ctx, [-187, 29.2, 47.6], "GREAT", 8, "side", 0.12)}${paint(ctx, [-131, 29.2, 47.6], "WESTERN", 8, "side", 0.12)}<path d="${crest}" fill="#e3b04b" fill-opacity=".85" stroke="#8c2f22" stroke-width=".8"/></g>`;
  // Orifice de remplissage à l'arrière
  cyl(ctx, "filler", "z", [-212, 0, 0], 6, 61, 66, { tone: "hi", owner: "tank" });
  cyl(ctx, "filler", "z", [-212, 0, 0], 6.8, 66, 67.4, { tone: "hi", owner: "tank" });
  // Écope (relevée) et sa commande ; volant du frein à main ; robinets d'eau
  solid(ctx, "scoop", [prismY([[-190, 9], [-170, 9], [-172, 14], [-186, 20], [-190, 20]], -8, 8)], { owner: "tframe", ref: [-180, 8, 13] });
  rod("scoop", [-188, 4, 20], [-188, 4, 36.5], 2.2, { owner: "tframe" });
  for (const [id, y] of [["scoopHandle", -18], ["handBrake", 18]]) {
    cyl(ctx, id, "z", [-76, y, 0], 0.9, 44, 56, { tone: "hi", owner: "tank" });
    ctx.ringAt(id, { o: [-76, y, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, 57, 58, 2.8, 4, { owner: "tank" });
    box(id, [-78.8, y - 0.5, 56], [-73.2, y + 0.5, 57], { tone: "mid", r: 0.2, steps: 1, owner: "tank" });
  }
  for (const y of [-11, 12]) {
    cyl(ctx, "waterCocks", "z", [-77, y, 0], 0.7, 44, 50, { tone: "hi", owner: "tank" });
    box("waterCocks", [-79, y - 2, 50], [-75, y + 2, 51.2], { tone: "hi", r: 0.4, steps: 2, owner: "tank" });
  }
  rod("waterHose", [-72, 19, 25.3], [-72, 19, 36.5], 1.3, { owner: "tframe" });
  // Freins à vide : cylindres sous la plaque de pelletage, réservoirs dans le châssis
  for (const y of [-12, 12]) cyl(ctx, "tenderBrakeCylinders", "z", [-75, y, 0], 3.4, 17, 29, { tone: "hi", owner: "tframe" });
  cyl(ctx, "vacuumTanks", "x", [0, 9, 24], 4.6, -137, -124, { tone: "hi", owner: "tframe" });
  cyl(ctx, "vacuumTanks", "x", [0, -9, 24], 4.6, -137, -124, { tone: "hi", owner: "tframe" });
  rod("vacuumTanks", [-130, -9, 28.6], [-130, -9, 34], 1.4, { owner: "tframe" });
  rod("vacuumTanks", [-130, 9, 28.6], [-130, 9, 34], 1.4, { owner: "tframe" });
  solid(ctx, "vacuumTanks", [block([-132, -22, 32], [-128, 22, 34])], { owner: "tframe" });
  rod("brakePipe", [-72, 15, 26], [-118, 15.6, 26], 0.8, { owner: "tframe" });
  rod("brakePipe", [-118, 15.6, 26], [-180, 15.6, 26], 0.8, { owner: "tframe" });
  rod("brakePipe", [-180, 15.6, 26], [-226, 9, 27], 0.8, { owner: "tframe" });
  // Traverse arrière, tampons, crochet
  solid(ctx, "bufferBeam", [block([-230, -31, 24], [-226, 31, 36.5])], { owner: "tbeam" });
  for (const y of [-22, 22]) {
    drum(ctx, "buffers", "x", [0, y, 28], [[-237.6, 2.2], [-232, 2.2], [-232, 4], [-230, 4]], { tone: "hi", owner: "tbeam" });
    drum(ctx, "buffers", "x", [0, y, 28], [[-240, 6], [-237.6, 6]], { tone: "hi", owner: "tbeam" });
  }
  solid(ctx, "coupling", [block([-233, -1.2, 25], [-230, 1.2, 29.5])], { owner: "tbeam" });
}
