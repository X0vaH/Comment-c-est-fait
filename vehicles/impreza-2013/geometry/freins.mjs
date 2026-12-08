// Freins (hydraulique) : servofrein, maître-cylindre, ABS, conduites.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { FA, RA, TF, TRR, P, at, S, Dots, box, turned, ball, rod, route, screws, fx, FLOOR_TOP } = ctx;
  {
    const BF = fx(103, 34, 60);
    turned("booster", BF, [[0, 9], [1.5, 11, 1], [7, 11, 1], [9, 8]], { tone: "hi", inner: G.arcOf(BF, 4.3, 11, P), extra: Dots(G.dotsOf(BF, 9, 5.5, 4, P, { all: true }), { size: 0.45 }) });
    turned("master", fx(112, 34, 60), [[0, 2.2], [11, 2.2]], { tone: "hi" }); // corps Ø 44 mm
    box("master", [113, 31, 62.2], [121, 37, 67.2], { tone: "mid", r: 1.5, extra: S(k.cylinder(117, 34, 1.6, 67.2, 1.4, P, 12), { tone: "mid" }) });
    box("abs", [108, -48, 52], [118, -38, 60], { tone: "mid", r: 1.5, extra: Dots([[110, -46], [116, -46], [110, -40], [116, -40]].map(([x, y]) => at([x, y, 60])), { size: 0.5, tone: "hi" }) });
    route("line", "brake1", [[123, 34, 60], [126.5, 34, 60], [126.5, 34, 66], [126.5, -43, 66], [116, -43, 66], [116, -43, 60]], 0.45, { tone: "mid", limp: true, bend: 5, maxLength: 30 });
    route("line", "brake2", [[108, -43, 56], [96, -43, 56], [96, -68, 56], [96, -68, 33], [-88, -68, 33]], 0.45, { tone: "mid", limp: true, bend: 6, maxLength: 30 });
    box("line", [-94, -72, 32], [-88, -63, 36], { tone: "mid", r: 0.6, steps: 2, extra: screws([[-91, -68, 36]]) });
    // Conduite du raccord vers la fusée arrière droite, en dedans du pneu
    route("line", "brake3", [[-94, -64.7, 33.5], [-118, -64.7, 33.5]], 0.45, { tone: "mid" });
    // Vers l'arrière gauche : du raccord, par-dessus le réservoir (tracé schématique)
    route("line", "brake4", [[-91, -65, 36], [-91, -65, 50], [-103, -65, 50], [-103, 64.7, 50], [-103, 64.7, 33.5], [-118, 64.7, 33.5]], 0.45, { tone: "mid", limp: true, bend: 6, maxLength: 30 });
    for (const s of [-1, 1]) {
      // Flexibles : du passage de roue à l'étrier avant, de la fusée à l'étrier arrière
      route("bhose", `bhoseF${s}`, [[124, s * 47, 56], [124, s * 62, 56], [FA - 8.8, s * 62, 44], [FA - 8.8, s * (TF - 1.8), 44]], 0.7, { tone: "hi", limp: true, bend: 3 });
      box("bhose", [-122, s * 63.5, 32.3], [-118, s * 66, 34.8], { tone: "mid", r: 0.3, steps: 2 });
      route("bhose", `bhoseR${s}`, [[-120, s * 64.7, 34.8], [-120, s * 64.7, 37.5], [-120, s * 69, 43.6], [RA - 8.4, s * 69, 43.6], [RA - 8.4, s * (TRR - 1.8), 43.6]], 0.7, { tone: "hi", limp: true, bend: 3 });
    }
    // Frein à main : levier entre les sièges avant et un câble vers chaque roue arrière (tracé schématique)
    box("handb", [28, 9.2, FLOOR_TOP], [36, 14.4, 30], { tone: "mid", r: 0.6, steps: 2 });
    ball("handb", [32, 11.8, 31], 1, { tone: "mid" });
    rod("handb", [32, 11.8, 31], [44, 11.8, 46], 0.9, { from: 1 });
    rod("handb", [44, 11.8, 46], [48, 11.8, 51.3], 1.4, { tone: "mid" });
    for (const [s, y0] of [[1, 12.6], [-1, 10.6]]) route("hbcable", `hbcable${s}`, [[28, y0, 24.8], [22, y0, 24.8], [10, s * 12, 24.8], [-117, s * 12, 24.8], [-126, s * 26, 24.8], [-126, s * 54, 24.8]], 0.5, { tone: "lo", limp: true, bend: 6, maxLength: 10 });
  }
}
