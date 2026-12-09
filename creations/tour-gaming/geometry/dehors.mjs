// Hors du boîtier : dissipateur M.2 retiré, antennes, prise, cordon, écran et clavier (ces trois derniers non compris).
import * as A from "../../../kit/audit.mjs";
import { lines, range } from "./outils.mjs";

export function build(ctx) {
  const { box, cylV, route, screws, R } = ctx;
  box("m2Shield", [10, 74, 0], [52, 87, 4], { tone: "hi", r: 1.5, steps: 3, extra: screws([[13, 80.5, 4], [49, 80.5, 4]], 1) });
  box("m2Shield", [16, 92, 0], [46, 101, 1], { tone: "mid", r: 0.6, steps: 2, bevel: 0 });
  for (const y of [-34, -18]) {
    box("antennas", [-127, y, 180], [-122, y + 5, 185], { tone: "mid", r: 1, steps: 2 });
    cylV("antennas", -124.5, y + 2.5, 1.8, 185, 232, { tone: "hi", seg: 14 });
  }
  box("outlet", [-166, -62, 0], [-148, -50, 26], { tone: "mid", r: 2, steps: 3, extra: screws([[-157, -50, 4]], 0.9) });
  route("cord", "cord", [[-129, -5, 36], [-140, -5, 36], [-140, -56, 36], [-157, -56, 36], [-157, -56, 26]], 2, { tone: "mid", limp: true, bend: 3 });
  box("monitor", [-210, 20, 0], [-180, 44, 3], { tone: "lo", r: 3, steps: 4 });
  box("monitor", [-199, 30, 3], [-191, 34, 20], { tone: "mid", r: 1, steps: 2 });
  box("monitor", [-232, 30, 20], [-158, 34, 66], { tone: "mid", r: 1.5, steps: 3 });
  box("monitor", [-229, 34, 23], [-161, 34.6, 63], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
  route("dpCable", "dp", [[-126, -13, 116.5], [-142, -13, 116.5], [-142, 32, 116.5], [-166, 32, 116.5], [-166, 32, 66]], 1.4, { tone: "mid", limp: true, bend: 5 });
  box("ioPorts", [-125, -38, 144], [-122, -32, 149], { tone: "mid", r: 0.6, steps: 2, bevel: 0 });
  box("keyboard", [-220, 62, 0], [-148, 92, 4], { tone: "mid", r: 2, steps: 3 });
  for (const y of [66, 74, 82]) for (const x of range(-215, -158, 9.5)) box("keyboard", [x, y, 4], [x + 7, y + 6, 6], { tone: "hi", r: 0.8, steps: 2, bevel: 0.3 });
  route("usbLine", "kbd", [[-125, -35, 146.5], [-134, -35, 146.5], [-134, -35, 2], [-134, 76, 2], [-148, 76, 2]], 1, { tone: "lo", limp: true, bend: 5 });
  // Ce qui est posé sur l'établi porte tout le reste (audit des appuis).
  for (const item of R.items) for (const shape of item.shapes) if (shape.name && A.boundsOf(shape).min[2] < 0.1) shape.ground = true;
}
