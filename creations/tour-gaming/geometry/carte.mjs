// Carte mère ATX (disposition du guide MSI, p. 26), mémoire vive et SSD. Composants soudés : forme schématique.
import { frame, lines, range } from "./outils.mjs";

export function build(ctx) {
  const { box, discAt, screws, Dots, at } = ctx;
  const Y = -38; // face de la carte
  for (const x of [-100, -46, 10]) for (const z of [76, 146, 216]) box("standoffs", [x - 2, -42, z - 2], [x + 2, -39.6, z + 2], { tone: "hi", r: 1.8, steps: 3, bevel: 0 });
  box("mobo", [-106, -39.6, 70], [16, Y, 222], { tone: "mid", r: 0.6, steps: 2, bevel: 0.2, extra:
    screws([-100, -46, 10].flatMap((x) => [76, 146, 216].map((z) => [x, Y, z])), 1.1) +
    Dots(range(-70, -44, 3.2).flatMap((x) => [116, 92].map((z) => at([x, Y, z]))), { size: 0.4, tone: "lo" }) });
  const on = (id, x0, z0, x1, z1, h, opts = {}) => box(id, [x0, Y, z0], [x1, Y + h, z1], { r: 0.5, steps: 2, bevel: 0.25, ...opts });
  // Prises arrière, sous leur capot
  on("ioShroud", -105, 180, -96, 214, 22, { tone: "mid", extra: screws([[-100.5, -16, 185], [-100.5, -16, 197], [-100.5, -16, 209]], 0.9) });
  for (const z of [152, 161, 170]) box("ioPorts", [-119, -38, z], [-106, -31, z + 6], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  for (const z of [136, 144]) box("ioPorts", [-119, -38, z], [-106, -32, z + 5], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  box("ioPorts", [-106, -38, 134], [-104, -32, 178], { tone: "mid", r: 0.3, steps: 2, bevel: 0 });
  // Dissipateurs des régulateurs de tension
  on("vrm", -92, 162, -86, 206, 16, { tone: "hi", extra: lines(ctx, range(168, 200, 8).map((z) => [[-86, Y, z], [-86, Y + 16, z]])) });
  on("vrm", -84, 205, -46, 213, 14, { tone: "hi", extra: lines(ctx, range(-78, -52, 6.5).map((x) => [[x, Y + 14, 205], [x, Y + 14, 213]])) });
  for (const z of range(164, 194, 6)) on("vrm", -80, z, -76, z + 4, 3, { tone: "mid" });
  // Socle AM5 et son levier
  on("socket", -70, 169, -42, 193, 2, { tone: "mid", extra: screws([[-68, -36, 171], [-44, -36, 171], [-68, -36, 191], [-44, -36, 191]], 0.9) });
  on("socket", -41, 170, -39.4, 192, 1.4, { tone: "hi" });
  // Fentes DIMM A1, A2, B1, B2 (A1 près du socle) ; barrettes en A2 et B2
  [-28, -23, -18, -13].forEach((x, i) => {
    on("dimmSlots", x - 1.4, 143, x + 1.4, 210, 3, { tone: "lo" });
    for (const z of [140, 210]) on("dimmSlots", x - 1.4, z, x + 1.4, z + 3, 5, { tone: "mid" });
    if (i % 2 === 0) return;
    box("ram", [x - 0.5, -35, 143], [x + 0.5, -33, 210], { tone: "lo", r: 0.2, steps: 2, bevel: 0 });
    box("ram", [x - 1.5, -33, 143], [x + 1.5, -18, 210], { tone: "hi", r: 0.4, steps: 2, bevel: 0.2, extra: lines(ctx, [-22, -29].map((y) => [[x + 1.5, y, 143], [x + 1.5, y, 210]])) });
  });
  // SSD M.2 2280 (22 x 80 mm) en M2_1 avec son attache ; dissipateur retiré
  on("m2Slot", -81, 136, -76, 148, 4, { tone: "lo" });
  box("ssd", [-76, -37, 136.5], [-36, -36, 147.5], { tone: "mid", r: 0.3, steps: 2, bevel: 0 });
  for (const [x0, x1] of [[-72, -62], [-60, -50]]) box("ssd", [x0, -36, 138], [x1, -34.6, 146], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  box("ssd", [-47, -36, 139], [-40, -35, 145], { tone: "hi", r: 0.4, steps: 2, bevel: 0 });
  on("m2Slot", -36, 139, -33, 145, 2.4, { tone: "hi" });
  // Fentes PCIe : E1 (processeur), E2 et E3 (jeu de puces) ; M2_2 et M2_3 sous leurs plaques
  on("pcie1", -98, 123, -52, 127, 4, { tone: "hi" });
  on("pcieOther", -98, 108, -82, 111, 4, { tone: "lo" });
  on("pcieOther", -98, 87, -86, 90, 4, { tone: "lo" });
  on("m2Others", -76, 94, -30, 105, 3, { tone: "hi", extra: screws([[-73, -35, 99.5], [-33, -35, 99.5]], 0.8) });
  on("m2Others", -76, 78, -30, 89, 3, { tone: "hi", extra: screws([[-73, -35, 83.5], [-33, -35, 83.5]], 0.8) });
  discAt("battery", frame("y", [-44, Y, 115]), 0, 2, 5, { tone: "hi" });
  on("chipset", -24, 78, 6, 100, 5, { tone: "hi", extra: lines(ctx, range(-18, 0, 6).map((x) => [[x, Y + 5, 78], [x, Y + 5, 100]])) });
  // Puces : BIOS, surveillance, audio, réseau, Wi-Fi
  on("bios", -4, 108, 4, 115, 2, { tone: "hi" });
  on("superio", -20, 108, -11, 117, 1.6, { tone: "hi" });
  on("audioChip", -101, 79, -93, 86, 1.8, { tone: "hi" });
  for (const x of [-101, -96, -91]) discAt("audioChip", frame("y", [x, Y, 93]), 0, 4, 2, { tone: "mid" });
  on("lanChip", -102, 118, -95, 121, 1.6, { tone: "hi" });
  on("wifi", -104, 98, -88, 105, 4, { tone: "mid", extra: screws([[-90, -34, 101.5]], 0.7) });
  // Connecteurs d'alimentation
  on("atx24", 9, 150, 15, 178, 10, { tone: "hi", extra: Dots(range(153, 175, 2.4).flatMap((z) => [10.8, 13.2].map((x) => at([x, -28, z]))), { size: 0.5 }) });
  for (const x of [-99, -89]) box("eps", [x - 4.5, -38, 216], [x + 4.5, -29, 222], { tone: "hi", r: 0.4, steps: 2, bevel: 0.2 });
  // Connecteurs de façade, SATA, ventilateurs
  on("frontHeaders", 9, 134, 15, 142, 7, { tone: "hi" });
  on("frontHeaders", 9, 108, 15, 118, 7, { tone: "hi" });
  on("frontHeaders", -92, 71, -84, 75, 5, { tone: "hi" });
  on("frontHeaders", 6, 71, 15, 75, 5, { tone: "hi" });
  for (const z of [80, 88, 96]) on("sata", 8, z, 16, z + 6, 7, { tone: "mid" });
  on("fanHeaders", -29, 215, -23, 220, 5, { tone: "hi" });
  on("fanHeaders", 4, 215, 10, 220, 5, { tone: "hi" });
  on("fanHeaders", -52, 71, -45, 75, 5, { tone: "hi" });
  for (const z of [190, 196, 202, 208]) on("debugLed", 8, z, 12, z + 2.4, 1.4, { tone: "hi" });
}
