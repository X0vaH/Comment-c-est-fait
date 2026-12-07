// Freins (hydraulique) : servofrein, maître-cylindre, ABS, conduites.
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";

export function build(ctx) {
  const { P, at, S, Dots, box, turned, route, screws, fx } = ctx;
  {
    const BF = fx(103, 34, 60);
    turned("booster", BF, [[0, 9], [1.5, 11, 1], [7, 11, 1], [9, 8]], { tone: "hi", inner: G.arcOf(BF, 4.3, 11, P), extra: Dots(G.dotsOf(BF, 9, 5.5, 4, P, { all: true }), { size: 0.45 }) });
    turned("master", fx(112, 34, 60), [[0, 3], [11, 3]], { tone: "hi" });
    box("master", [113, 31, 63], [121, 37, 68], { tone: "mid", r: 1.5, extra: S(k.cylinder(117, 34, 1.6, 68, 1.4, P, 12), { tone: "mid" }) });
    box("abs", [108, -48, 52], [118, -38, 60], { tone: "mid", r: 1.5, extra: Dots([[110, -46], [116, -46], [110, -40], [116, -40]].map(([x, y]) => at([x, y, 60])), { size: 0.5, tone: "hi" }) });
    route("line", "brake1", [[123, 34, 60], [126.5, 34, 60], [126.5, 34, 66], [126.5, -43, 66], [116, -43, 66], [116, -43, 60]], 0.45, { tone: "mid", limp: true, bend: 5, maxLength: 30 });
    route("line", "brake2", [[108, -43, 56], [96, -43, 56], [96, -68, 56], [96, -68, 34], [-88, -68, 34]], 0.45, { tone: "mid", limp: true, bend: 6, maxLength: 30 });
    box("line", [-94, -72, 32], [-88, -64, 36], { tone: "mid", r: 1, steps: 2, extra: screws([[-91, -68, 36]]) });
  }
}
