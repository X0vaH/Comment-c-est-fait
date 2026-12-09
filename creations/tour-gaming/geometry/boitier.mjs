// Boîtier : plancher, pieds, plateau de carte mère, paroi arrière, cadre, cache du bloc, filtres, façade et panneaux retirés.
import * as k from "../../../kit/iso-kit.mjs";
import { lines, range } from "./outils.mjs";

export function build(ctx) {
  const { box, cylV, screws, Ln, P } = ctx;
  for (const x of [-108, 104]) for (const y of [-48, 48]) { cylV("feet", x, y, 7, 0, 2, { tone: "lo" }); cylV("feet", x, y, 5.5, 2, 8, { tone: "mid" }); }
  box("chassis", [-122, -58, 8], [121, 58, 12], { tone: "mid", r: 1, steps: 2, extra: lines(ctx, [[[-122, 40, 12], [121, 40, 12]]]) });
  box("filters", [-112, 58, 8.6], [-50, 59.6, 11.4], { tone: "lo", r: 0.3, steps: 2, bevel: 0 });
  // Plateau de carte mère et ancrages
  box("tray", [-119, -44, 12], [121, -42, 240], { tone: "lo", r: 0.3, steps: 2, bevel: 0.2 });
  for (const x of [66, 84]) for (const z of [70, 130, 200]) box("tray", [x, -42, z], [x + 3, -40.6, z + 9], { tone: "mid", r: 0.4, steps: 2, bevel: 0 });
  for (const [x, z, h] of [[30, 152, 22], [30, 133, 10], [30, 107, 10], [-99, 229, 7], [-89, 229, 7], [-36, 40, 8], [-30, 29, 8], [-36, 21, 8], [24, 69, 8], [100, 96, 8], [-112, 224, 6]])
    box("grommets", [x - 5, -42, z], [x + 5, -40.5, z + h], { tone: "mid", r: 0.6, steps: 2, bevel: 0.2 });
  // Paroi arrière : ouverture du bloc en bas, fentes d'extension
  box("rearWall", [-122, -58, 57], [-119, 58, 240], { tone: "mid", r: 0.3, steps: 2, bevel: 0.2 });
  box("rearWall", [-122, 33, 12], [-119, 58, 57], { tone: "mid", r: 0.3, steps: 2, bevel: 0.2 });
  box("rearWall", [-122, -58, 12], [-119, -42, 57], { tone: "mid", r: 0.3, steps: 2, bevel: 0.2 });
  for (const z of range(68, 92, 8)) box("slotCovers", [-119, -34, z], [-117.8, 30, z + 5.4], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  // Cadre : montants et longerons du dessus
  box("chassis", [117, 54, 12], [121, 58, 236], { tone: "mid", r: 0.6, steps: 2 });
  box("chassis", [117, -42, 12], [121, -38, 236], { tone: "mid", r: 0.6, steps: 2 });
  box("chassis", [-119, 54, 236], [121, 58, 240], { tone: "mid", r: 0.6, steps: 2, extra: screws([[-100, 56, 240], [100, 56, 240]], 0.8) });
  box("chassis", [-119, -42, 236], [121, -38, 240], { tone: "mid", r: 0.6, steps: 2 });
  box("chassis", [117, -38, 236], [121, 54, 240], { tone: "mid", r: 0.6, steps: 2 });
  // Dessus à l'avant : bouton avec DEL, 2 USB-A, 1 USB-C, prise casque
  box("chassis", [96, 36, 240], [121, 58, 243], { tone: "mid", r: 1.5, steps: 3 });
  cylV("powerButton", 115, 50, 4, 243, 245.4, { tone: "hi", extra: Ln(k.ring(115, 50, 2.4, 245.4, P, 20), { tone: "lo" }) });
  for (const x of [106, 100]) box("frontPorts", [x - 2, 42, 243], [x + 1, 52, 244], { tone: "hi", r: 0.3, steps: 2, bevel: 0 });
  box("frontPorts", [110, 38, 243], [113, 43, 244], { tone: "hi", r: 1.4, steps: 3, bevel: 0 });
  cylV("frontPorts", 117, 40, 1.8, 243, 244, { tone: "hi", seg: 14 });
  // Cache du bloc : plaque seule (la joue latérale n'est pas dessinée, pour voir le bloc)
  box("psuCover", [-119, -42, 60], [40, 46, 62.4], { tone: "mid", r: 0.6, steps: 2, extra: lines(ctx, [34, 40].map((y) => [[-119, y, 62.4], [40, y, 62.4]])) });
  box("psuCover", [36, 42, 12], [40, 46, 60], { tone: "mid", r: 0.6, steps: 2 });
  box("psuCover", [-90, -41, 62.4], [-78, -34, 63.4], { tone: "lo", r: 1.5, steps: 3, bevel: 0 });
  box("grommets", [-36, 40, 62.4], [-22, 45.6, 63.4], { tone: "lo", r: 1.2, steps: 3, bevel: 0 });
  // Support anti-affaissement de la carte graphique
  box("gpuSupport", [-16, 32, 62.4], [-4, 44, 65], { tone: "mid", r: 1.5, steps: 3 });
  box("gpuSupport", [-12, 38, 65], [-8, 42, 98], { tone: "mid", r: 0.8, steps: 2 });
  box("gpuSupport", [-12, 29, 98], [-8, 42, 102], { tone: "hi", r: 0.6, steps: 2 });
  // Panneau d'acier, côté droit : en place, derrière le plateau
  box("steelSide", [-122, -60, 8], [121, -58, 240], { tone: "lo", r: 0.3, steps: 2, bevel: 0.2 });

  // ---------- Panneaux retirés, posés debout autour ----------
  box("frontPanel", [174, -58, 6], [178, 60, 238], { tone: "mid", r: 1.5, steps: 3, extra:
    lines(ctx, range(-50, 52, 6).map((y) => [[178, y, 6], [178, y, 238]]), "lo") });
  for (const y of [-52, 46]) box("frontPanel", [170, y, 0], [182, y + 8, 6], { tone: "lo", r: 1, steps: 2 });
  box("filters", [178, -40, 226], [180, 42, 231], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  box("glass", [-10, -130, 6], [205, -127, 236], { tone: "hi", r: 2, steps: 3, extra: screws([[0, -127, 226], [0, -127, 16], [195, -127, 16], [195, -127, 226]], 1.2) });
  for (const x of [0, 190]) box("glass", [x, -134, 0], [x + 8, -123, 6], { tone: "lo", r: 1, steps: 2 });
  box("topPanel", [-278, -84, 6], [-158, -80, 250], { tone: "mid", r: 2, steps: 3, extra: lines(ctx, range(-270, -166, 8).map((x) => [[x, -80, 6], [x, -80, 250]])) });
  box("topPanel", [-226, -80, 150], [-210, -77, 220], { tone: "hi", r: 1, steps: 2 });
  for (const x of [-272, -172]) box("topPanel", [x, -88, 0], [x + 8, -76, 6], { tone: "lo", r: 1, steps: 2 });
}
