// Habitacle : tableau de bord, pédales, sièges, banquette, ceintures.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";

export function build(ctx) {
  const { P, at, Ln, put, box, turned, prism, YF, outline, FLOOR_TOP } = ctx;
  turned("beam", G.frameOf([86, -62, 72], [0, 1, 0], [1, 0, 0], [0, 0, 1]), [[0, 2.2], [124, 2.2]], { tone: "mid" });
  for (const s of [-1, 1]) box("beam", [83, s * 62, 32], [89, s * 66, 76], { tone: "mid", r: 1, steps: 2 });
  // Filtre d'habitacle côté passager, sous la traverse (le boîtier de ventilation n'est pas dessiné)
  box("cabinf", [81, -46, 67], [91, -24, 69.8], { tone: "hi", r: 0.6, steps: 2, bevel: 0, extra: Ln(Array.from({ length: 9 }, (_, i) => k.lineOnTop([81, -44 + i * 2.25], [91, -44 + i * 2.25], 69.8, P)).join(""), { tone: "faint" }) });
  box("pedal", [97, 26, 50], [100, 44, 60], { tone: "mid", r: 1, steps: 2 });
  for (const py of [38, 30]) {
    box("pedal", [88, py - 1.2, 50], [97, py + 1.2, 52], { tone: "mid", r: 0.4, steps: 2 });
    box("pedal", [88, py - 1.2, 31], [89.2, py + 1.2, 50], { tone: "mid", r: 0.4, steps: 2 });
    box("pedal", [86.4, py - (py > 34 ? 3 : 2), 30], [89.2, py + (py > 34 ? 3 : 2), 31], { tone: "hi", r: 0.6, steps: 2 });
  }
  function seat(id, x0, y0, wid) {
    // Assise à ~280 mm du plancher, dossier de 500 mm incliné de 15,6°
    box(id, [x0 + 2, y0 + 6, FLOOR_TOP], [x0 + 48, y0 + wid - 6, FLOOR_TOP + 16], { tone: "lo", r: 2, steps: 2, bevel: 0 });
    box(id, [x0, y0, FLOOR_TOP + 16], [x0 + 50, y0 + wid, FLOOR_TOP + 24], { tone: "mid", r: 6, steps: 6, bevel: 1, extra: (plan) => outline(k.insetPlan(plan, 6), FLOOR_TOP + 24, 6) });
    const zb = FLOOR_TOP + 24;
    const zt = zb + 50;
    const lean = 14;
    prism(id, YF, [[x0 + 2, -zb], [x0 + 10, -zb], [x0 + 10 - lean, -zt], [x0 + 2 - lean, -zt]], y0 + 1, y0 + wid - 1, { tone: "mid" });
    const hx = x0 + 2 - lean;
    prism(id, YF, [[hx - 1, -(zt + 2)], [hx + 7, -(zt + 2)], [hx + 6, -(zt + 10)], [hx, -(zt + 10)]], y0 + wid / 2 - 9, y0 + wid / 2 + 9, { tone: "mid" });
    for (const dy of [-5, 5]) {
      const p0 = [hx + 4, y0 + wid / 2 + dy, zt];
      const p1 = [hx + 3.8, y0 + wid / 2 + dy, zt + 2];
      put(id, p0, Ln(k.pathOf([at(p0), at(p1)]), { tone: "mid" }), [A.tube([p0, p1], 0.5)]);
    }
  }
  // Bord avant d'assise à ~240 mm des patins de pédale
  seat("seat", 12, 14, 42);
  seat("seat", 12, -56, 42);
  // Banquette (rabattable 60/40 sur la vraie voiture) dessinée en deux moitiés égales de part et d'autre du tunnel,
  // dossiers rabattus à plat sur l'assise
  for (const [ya, yb] of [[-58, -13], [13, 58]]) {
    box("bench", [-70, ya + 4, FLOOR_TOP], [-30, yb - 4, FLOOR_TOP + 8], { tone: "lo", r: 2, steps: 2, bevel: 0 });
    box("bench", [-72, ya, FLOOR_TOP + 8], [-28, yb, FLOOR_TOP + 16], { tone: "mid", r: 6, steps: 6, bevel: 1 });
    box("bench", [-70, ya + 0.5, FLOOR_TOP + 16], [-30, yb - 0.5, FLOOR_TOP + 22], { tone: "mid", r: 5, steps: 5, bevel: 1, extra: (plan) => outline(k.insetPlan(plan, 5), FLOOR_TOP + 22, 5) });
  }
  for (const s of [-1, 1]) box("belt3", [15, s * 56, FLOOR_TOP], [23, s * 62, FLOOR_TOP + 11], { tone: "mid", r: 1, steps: 2 });
}
