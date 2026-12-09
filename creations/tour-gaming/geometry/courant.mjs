// Bloc d'alimentation (140 x 150 x 86 mm) et câbles internes. Les trajets derrière le plateau ne sont pas visibles.
import { fan, lines } from "./outils.mjs";

export function build(ctx) {
  const { box, route, screws } = ctx;
  box("psu", [-119, -42, 22], [-52, 33, 55], { tone: "hi", r: 1.5, steps: 3, extra:
    lines(ctx, [49, 28].map((z) => [[-119, 33, z], [-52, 33, z]]), "lo") + screws([[-115, 33, 52], [-56, 33, 52], [-115, 33, 25], [-56, 33, 25]], 0.9) });
  fan(ctx, "psuFan", "z", [-117, -35, 12], 60, 10, "psufan");
  box("psuInlet", [-129, -16, 28], [-119, 6, 44], { tone: "mid", r: 1, steps: 2 });
  box("psuInlet", [-125, 12, 30], [-119, 22, 42], { tone: "hi", r: 0.6, steps: 2 });
  for (const [y, z] of [[-24, 45], [-12, 34], [-24, 27]]) box("psu", [-52, y - 5, z - 4], [-49, y + 5, z + 3], { tone: "mid", r: 0.4, steps: 2, bevel: 0 });
  const cable = (id, name, pts, r) => route(id, name, pts, r, { tone: "mid", limp: true, bend: 3.5 });
  // Départs du bloc vers le plateau
  cable("cable24", "p24", [[-49, -24, 44], [-36, -24, 44], [-36, -40.5, 44]], 2.4);
  cable("cableCpu", "pCpu", [[-49, -12, 33], [-30, -12, 33], [-30, -40.5, 33]], 1.8);
  cable("cableGpu", "pGpu", [[-49, -24, 25], [-36, -24, 25], [-36, -40.5, 25]], 1.8);
  // Arrivées : 24 broches (4 faisceaux visibles)
  [155, 160, 165, 170].forEach((z, i) => cable("cable24", `atx${i}`, [[30, -40.5, z], [30, -32, z], [15, -32, z]], 1.5));
  for (const x of [-99, -90]) cable("cableCpu", `eps${x < -97 ? 1 : 2}`, [[x, -40.5, 232.5], [x, -33, 232.5], [x, -33, 222]], 1.2);
  // PCIe : monte du cache du bloc jusqu'à la carte
  [-33, -29, -25].forEach((x, i) => cable("cableGpu", `pcie${i}`, [[x, 37, 122.5], [x, 43, 122.5], [x, 43, 63.4]], 1.3));
  cable("usbcCable", "jusb1", [[30, -40.5, 138], [30, -34, 138], [15, -34, 138]], 1.6);
  cable("usbCable", "jusb2", [[30, -40.5, 112], [30, -34, 112], [15, -34, 112]], 1.6);
  cable("audioCable", "jaud", [[-88, -36, 63.4], [-88, -36, 71]], 0.9);
  cable("frontWires", "jfp", [[24, -40.5, 73], [24, -35.5, 73], [15, -35.5, 73]], 0.7);
  cable("fanCables", "cpuFan", [[-26, -11, 211], [-26, -11, 217.5], [-26, -33, 217.5]], 0.8);
  cable("fanCables", "sysFront", [[104.5, -27, 100], [100, -27, 100], [100, -40.5, 100]], 0.8);
  cable("fanCables", "sysChain", [[104.5, -27.8, 123.5], [99, -27.8, 123.5], [99, -27.8, 130.2], [104.5, -27.8, 130.2]], 0.7);
  cable("fanCables", "sysRear", [[-112, -30, 214], [-112, -35, 214], [-112, -35, 227], [-112, -40.5, 227]], 0.8);
}
