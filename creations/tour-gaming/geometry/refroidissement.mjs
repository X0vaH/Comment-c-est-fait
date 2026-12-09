// Processeur, pâte, refroidisseur à double tour (Peerless Assassin 120 SE) et ventilateurs du boîtier.
import { fan, lines, range } from "./outils.mjs";

export function build(ctx) {
  const { box, route, screws, Dots, at } = ctx;
  box("cpu", [-66, -36, 171], [-46, -34.6, 191], { tone: "mid", r: 0.4, steps: 2, bevel: 0 });
  box("cpu", [-64, -34.6, 173], [-48, -33, 189], { tone: "hi", r: 2, steps: 3 });
  box("paste", [-63, -33, 174], [-49, -32.5, 188], { tone: "lo", r: 4, steps: 4, bevel: 0 });
  box("coolerBase", [-67, -32.5, 167], [-49, -27, 195], { tone: "hi", r: 0.8, steps: 2 });
  box("coolerBase", [-66, -27, 170], [-50, -24, 192], { tone: "mid", r: 0.8, steps: 2, extra: screws([[-58, -24, 173], [-58, -24, 189]], 1.2) });
  // 6 caloducs en U, de la base aux deux tours
  [169.5, 174, 178.5, 183.5, 188, 192.5].forEach((z, i) => {
    route("heatpipes", `pipeF${i}`, [[-49, -29.8, z], [-42, -29.8, z], [-42, -10, z]], 1.5, { tone: "hi", bend: 3 });
    route("heatpipes", `pipeR${i}`, [[-67, -29.8, z], [-74, -29.8, z], [-74, -10, z]], 1.5, { tone: "hi", bend: 3 });
  });
  const tower = (x0, x1) => box("cooler", [x0, -10, 151], [x1, 38, 211], { tone: "mid", r: 0.3, steps: 2, bevel: 0, extra:
    lines(ctx, range(-7.6, 36, 2.4).flatMap((y) => [[[x0, y, 211], [x1, y, 211]], [[x1, y, 151], [x1, y, 211]]]), "faint") +
    Dots([156, 165, 174, 188, 197, 206].map((z) => at([(x0 + x1) / 2, 38, z])), { size: 1.4 }) });
  tower(-83, -65);
  tower(-51, -33);
  fan(ctx, "coolerFans", "x", [-65, -14, 151], 60, 14, "midfan");
  fan(ctx, "coolerFans", "x", [-33, -14, 151], 60, 12.5, "frontfan"); // remonté pour dégager la mémoire
  // Ventilateurs du boîtier : 2 en entrée à l'avant, 1 en sortie à l'arrière (choix de montage)
  fan(ctx, "fanFront", "x", [104.5, -30, 66], 60, 12.5, "front1");
  fan(ctx, "fanFront", "x", [104.5, -30, 128], 60, 12.5, "front2");
  for (const z of [96, 158]) box("fanFront", [111, 30, z - 4], [121, 54, z + 4], { tone: "lo", r: 0.6, steps: 2 });
  fan(ctx, "fanRear", "x", [-119, -30, 160], 60, 12.5, "rear");
}
