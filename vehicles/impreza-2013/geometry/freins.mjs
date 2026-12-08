// Freins (hydraulique) : servofrein, maître-cylindre, ABS, conduites.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { P, at, S, Dots, box, turned, route, screws, fx } = ctx;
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
    route("line", "brake3", [[-94, -64.7, 33.5], [-122, -64.7, 33.5]], 0.45, { tone: "mid" });
  }
}
