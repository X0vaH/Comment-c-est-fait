
import { block, cyl, drum, link, paint, prismX, rect, solid, onSide } from "./outils.mjs";

export function build(ctx) {
  const { rod, box, Ln, ball } = ctx;
  // Flancs de l'abri : panneau avant avec fenêtre, ouverture d'accès à l'arrière
  for (const [y0, y1] of [[29, 30], [-30, -29]]) {
    const near = y0 > 0;
    solid(ctx, "cabSides", [block([-49, y0, 36.5], [-28, y1, 65])], { owner: "cab", ref: [-38, y1, 50], extra: () => near ? paint(ctx, [-38.5, y1 + 0.05, 48], "5900", 7.2) + Ln(onSide(ctx, rect(-47, 39, -30, 62), y1 + 0.02), { className: "lining" }) : "" });
    solid(ctx, "cabSides", [block([-30, y0, 65], [-28, y1, 90]), block([-49, y0, 65], [-47, y1, 90]), block([-47, y0, 82], [-30, y1, 90])], { owner: "cab", ref: [-38, y1, 80] });
    solid(ctx, "cabSides", [block([-62, y0, 36.5], [-60, y1, 58])], { owner: "cab" });
    rod("handRails", [-61, near ? 30.6 : -30.6, 58], [-61, near ? 30.6 : -30.6, 90], 0.55, { owner: "cab" });
  }
  // Face avant (lunettes), de part et d'autre du foyer
  for (const [y0, y1] of [[22, 29], [-29, -22]]) {
    solid(ctx, "cabFront", [block([-29.4, y0, 36.5], [-28, y1, 72])], { owner: "cab", ref: [-28, (y0 + y1) / 2, 55] });
    solid(ctx, "cabFront", [block([-29.4, y0, 82], [-28, y1, 90])], { owner: "cab" });
    solid(ctx, "cabFront", [block([-29.4, y0 > 0 ? 27.4 : y0, 72], [-28, y0 > 0 ? y1 : -27.4, 82]), block([-29.4, y0 > 0 ? y0 : -23.6, 72], [-28, y0 > 0 ? 23.6 : y1, 82])], { owner: "cab" });
  }
  solid(ctx, "cabFront", [block([-29.4, -22, 88.4], [-28, 22, 90])], { owner: "cab" });
  // Toit cintré
  const roof = [];
  const zr = (y) => 96.4 - 6.4 * (y / 30.6) ** 2;
  const ys = Array.from({ length: 13 }, (_, i) => -30.6 + (i * 61.2) / 12);
  for (let i = 0; i < 12; i++) roof.push(prismX([[ys[i], zr(ys[i])], [ys[i + 1], zr(ys[i + 1])], [ys[i + 1], zr(ys[i + 1]) + 1.2], [ys[i], zr(ys[i]) + 1.2]], -62, -26.4));
  solid(ctx, "cabRoof", roof, { owner: "cab", ref: [-44, 0, 96] });

  // ---------- Commandes, sur la plaque arrière du foyer ----------
  const backhead = -30.6;
  const mount = (id, x, y, z, r = 0.6) => rod(id, [x, y, z], [backhead, y, z], r, { owner: "ctl" });
  // Fontaine (distributeur de vapeur)
  solid(ctx, "manifold", [block([-35, -9, 83], [-30.6, 1, 86])], { owner: "ctl" });
  for (const y of [-7, -3, -0.5]) cyl(ctx, "manifold", "x", [0, y, 84.5], 0.9, -36.4, -35, { tone: "hi", owner: "ctl" });
  // Levier du régulateur
  cyl(ctx, "regulatorHandle", "x", [0, -4, 79], 1.6, -34, -30.6, { tone: "hi", owner: "ctl" });
  solid(ctx, "regulatorHandle", [prismX(link([-4, 79], 1.3, [-16, 70], 0.9), -35.2, -34)], { owner: "ctl", ref: [-34, -9, 75] });
  ball("regulatorHandle", [-32.6, -16.4, 69.6], 1.5, { owner: "ctl" });
  // Manomètre de chaudière et manomètre de vide
  for (const [id, y, z, r] of [["pressureGauge", -8, 73, 3.2], ["vacuumGauge", -18, 77, 2.6]]) {
    mount(id, -35, y, z, 0.7);
    cyl(ctx, id, "x", [0, y, z], r, -36.6, -35, { tone: "hi", owner: "ctl" });
    rod(id, [-35.8, y, z + r - 0.2], [-35.8, y, 83.2], 0.4, { owner: "ctl" });
  }
  // Tube de niveau d'eau et robinets d'essai
  rod("waterGauge", [-34, 0, 64.2], [-34, 0, 73.8], 0.8, { owner: "ctl" });
  for (const z of [63, 75]) { mount("waterGauge", -32.8, 0, z, 0.9); ball("waterGauge", [-34, 0, z], 1.2, { owner: "ctl", bias: 1 }); }
  for (const z of [65.6, 69, 72.4]) { mount("waterGauge", -32.1, -3.4, z, 0.55); ball("waterGauge", [-33, -3.4, z], 0.9, { owner: "ctl", bias: 1 }); }
  // Robinet du souffleur
  mount("blowerValve", -36, -13, 66, 0.8);
  cyl(ctx, "blowerValve", "x", [0, -13, 66], 2.2, -37, -36, { tone: "hi", owner: "ctl" });
  // Vis de changement de marche, côté droit, et son volant
  box("reverser", [-50, -22, 36.5], [-44, -18, 52], { tone: "mid", r: 0.6, steps: 2, owner: "ctl" });
  rod("reverser", [-50, -20, 55], [-30.6, -20, 55], 1.1, { owner: "ctl" });
  box("reverser", [-48, -21, 52], [-45, -19, 54.2], { tone: "mid", r: 0.3, steps: 1, owner: "ctl" });
  cyl(ctx, "reverser", "x", [0, -20, 55], 4.6, -51, -50, { tone: "hi", owner: "ctl" });
  // Robinet de frein, éjecteur, graisseur à voyants, boîtier de contrôle automatique
  cyl(ctx, "brakeValve", "z", [-39, -11, 0], 1.8, 56, 62, { tone: "hi", owner: "ctl" });
  mount("brakeValve", -37.2, -11, 57.6, 0.9);
  cyl(ctx, "ejector", "x", [0, -23, 84], 1.8, -52, -30.6, { tone: "hi", owner: "ctl" });
  box("ejector", [-30.6, -24, 85.8], [-29.4, -22, 88], { tone: "mid", r: 0.2, steps: 1, owner: "ctl" });
  box("lubricator", [-35, -17.6, 57], [-31.6, -14, 63], { tone: "hi", r: 0.6, steps: 2, owner: "ctl" });
  mount("lubricator", -31.6, -15.8, 58.4, 0.8);
  for (const y of [-16.8, -14.8]) ball("lubricator", [-33.3, y, 63.7], 0.8, { owner: "ctl", bias: 1 });
  box("atcBox", [-34, -28.9, 66], [-29.4, -24, 74], { tone: "mid", r: 0.6, steps: 2, owner: "ctl" });
  cyl(ctx, "atcBox", "z", [-31.7, -26.4, 0], 1.6, 74, 76, { tone: "hi", owner: "ctl" });

  // Sifflets sur le ciel du foyer
  for (const y of [-6, -1.6]) {
    cyl(ctx, "whistles", "z", [-24, y, 0], 0.7, 88, 91, { tone: "hi", owner: "cab" });
    drum(ctx, "whistles", "z", [-24, y, 0], [[91, 1.4], [93.6, 1.4], [94.4, 0.7]], { tone: "hi", owner: "cab" });
  }
  // Injecteurs sous l'abri et tuyau de refoulement
  cyl(ctx, "injectors", "x", [0, 24, 30], 2, -46, -43, { tone: "hi", owner: "inj" });
  cyl(ctx, "injectors", "x", [0, 24, 30], 2.8, -43, -40, { tone: "hi", owner: "inj" });
  cyl(ctx, "injectors", "x", [0, 24, 30], 2, -40, -36, { tone: "hi", owner: "inj" });
  rod("injectors", [-41.5, 24, 32.8], [-41.5, 24, 35.4], 1, { owner: "inj" });
  rod("feedPipe", [-36, 24, 30], [-30, 24, 30], 0.9, { owner: "inj" });
  rod("feedPipe", [-30.4, 24, 30], [-28, 23, 35.4], 0.9, { owner: "inj" });
  ball("waterHose", [-47.3, 24, 30], 1.3, { owner: "tframe" });
  rod("waterHose", [-47.3, 24, 30], [-56, 21, 24], 1.3, { owner: "tframe" });
  ball("waterHose", [-56, 21, 24], 1.3, { owner: "tframe" });
  rod("waterHose", [-56, 21, 24], [-73.3, 19, 24], 1.3, { owner: "tframe", bias: -1 });
  // Attelage entre locomotive et tender
  solid(ctx, "drawbar", [block([-72, -4, 30], [-62, 4, 35.4])], { owner: "frame" });
}
