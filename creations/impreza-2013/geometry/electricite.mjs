// Carburant et électricité.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { P, S, Ln, Dots, box, cylV, discAt, route, seam, outline, screws, FLOOR_TOP } = ctx;
  for (const s of [-1, 1]) {
    box("fuel", [-110, s * 14, FLOOR_TOP], [-74, s * 58, 39.6], { tone: "hi", r: 7, steps: 6, bevel: 0.8, inner: (plan) => seam(plan, 31.6, 6), extra: (plan) => outline(k.insetPlan(plan, 5), 39.6, 6) });
  }
  box("fuel", [-108, -18, 39.6], [-80, 18, 44.6], { tone: "hi", r: 4, steps: 4, bevel: 0.6 });
  cylV("pump", -94, 36, 5, 39.6, 41.6, { tone: "mid", seg: 28, extra: Dots(G.dotsOf(G.frameOf([-94, 36, 41.6], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 4, 6, P, { all: true }), { size: 0.45 }) });
  // Goulotte : monte du réservoir puis part en biais vers la trappe du panneau latéral arrière
  const FILL = [[-86, 52, 39.6], [-86, 52, 50], [-86, 72, 74]];
  route("filler", "filler", FILL, 2.4, { tone: "mid", bend: 6, ends: [true, false], rings: { pitch: 1.4, fade: [0.1, 0.55] } });
  discAt("filler", G.frameAlong(FILL[2], G.unit3(G.sub3(FILL[2], FILL[1]))), 0, 1.6, 3.4, { tone: "hi", owner: "filler" });
  route("fline", "fuelLine", [[-94, 36, 41.6], [-94, 36, 47], [-76, 36, 47], [-76, 10, 47], [-76, 10, 18], [105, 10, 18], [105, 19, 18], [105, 19, 30]], 0.55, { tone: "mid", limp: true, bend: 6, maxLength: 8 });
  box("fline", [103, 16, 30], [107, 22, 36], { tone: "mid", r: 1, steps: 2 });
  // Batterie 230 × 125 × 225 mm sur plateau, console sous le bord extérieur contre le longeron
  box("battery", [181, 50, 46], [200, 58, 52], { tone: "mid", r: 1, steps: 2 });
  box("battery", [179, 46, 52], [202, 59, 53.5], { tone: "mid", r: 1, steps: 2 });
  box("battery", [180, 46.5, 53.5], [201, 58.5, 76], { tone: "hi", r: 1.5, steps: 3, bevel: 0.6, inner: (plan) => seam(plan, 72), extra: S(k.cylinder(198, 52, 1.4, 76, 1.6, P, 14), { tone: "mid" }) + Ln(k.planOutline({ x: 191, y: 48, w: 5, d: 4, r: 0.6 }, 76, P, 2), { tone: "faint" }) });
  cylV("battery", 189, 52, 1.4, 76, 77.6, { tone: "mid", seg: 14 });
  box("fuse", [150, 42, 52], [164, 51.5, 60], { tone: "mid", r: 2, extra: (plan) => outline(k.insetPlan(plan, 2), 60) + screws([[153, 46, 60], [161, 46, 60]]) });
  box("ecu", [84, -3, 74.2], [96, 11, 77.2], { tone: "mid", r: 1, steps: 2, bevel: 0.4, extra: Ln(Array.from({ length: 5 }, (_, i) => k.lineOnTop([84, -1 + i * 2.5], [96, -1 + i * 2.5], 77.2, P)).join(""), { tone: "faint" }) });
  route("harness", "harness", [[156, 49.8, 60], [156, 49.8, 75.7], [116, 49.8, 75.7], [116, 4, 75.7], [96, 4, 75.7]], 0.75, { tone: "lo", limp: true, bend: 5, maxLength: 30, rings: { pitch: 1.2, fade: [0.1, 0.55] } });
  route("harness", "batCable", [[189, 52, 77.6], [189, 52, 84], [148.5, 52, 84], [148.5, 26, 84], [148.5, 26, 45]], 0.6, { tone: "lo", limp: true, bend: 6, maxLength: 30 });
}
