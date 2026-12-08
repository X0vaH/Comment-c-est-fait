// Refroidissement : radiateur, condenseur, ventilateurs, durites, vase.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";

export function build(ctx) {
  const { P, S, Ln, put, box, cylV, route, seam, fx } = ctx;
  box("rad", [205, -34, 32], [208, 34, 68], { tone: "hi", r: 0.3, steps: 2, bevel: 0.2, extra: Ln(Array.from({ length: 21 }, (_, i) => k.segment([208, -32 + i * 3.2, 32], [208, -32 + i * 3.2, 68], P)).join(""), { tone: "faint" }) });
  for (const s of [-1, 1]) box("rad", [204, s * 34, 30], [209, s * 38, 70], { tone: "mid", r: 0.5, steps: 2 });
  box("cond", [209, -36, 34], [210.6, 36, 66], { tone: "mid", r: 0.3, steps: 2, bevel: 0, extra: Ln(Array.from({ length: 9 }, (_, i) => k.segment([210.6, -36, 36 + i * 3.5], [210.6, 36, 36 + i * 3.5], P)).join(""), { tone: "faint" }) });
  box("fan", [203, -33, 34], [205, 33, 66], { tone: "mid", r: 1, steps: 2 });
  for (const fy of [-16, 16]) {
    const F = fx(199.5, fy, 50);
    put("fan", G.pointOf(F, 2, 0, 0), S(G.ringBand(0, 3.5, 14.5, 15.5, F, P), { tone: "mid" }) + S(G.disc(0.5, 3.5, 3.5, F, P), { tone: "hi" }) + Ln(G.spokesOf(F, 1.7, 3.5, 14.5, 7, P, { sweep: 0.5 }), { tone: "lo" }), [A.ring(F, 0, 3.5, 14.5, 15.5), A.disc(F, 0.5, 3.5, 3.5), A.disc(F, 1.5, 1.9, 14.5)], { owner: `fan${fy}` });
  }
  route("hose", "hoseUp", [[204, 36, 64], [198, 36, 64], [195, 26.5, 42], [188, 26.5, 42]], 1.8, { tone: "mid", limp: true, bend: 2.2, rings: { pitch: 2.2, fade: [0.1, 0.55] } });
  route("hose", "hoseLo", [[204, -36, 34], [195, -36, 34], [195, -26.5, 44], [188, -26.5, 44]], 1.8, { tone: "mid", limp: true, bend: 2.2, rings: { pitch: 2.2, fade: [0.1, 0.55] } });
  box("tank", [190, -52, 52], [202, -44, 62], { tone: "hi", r: 2.5, steps: 4, bevel: 0.6, inner: (plan) => seam(plan, 56, 4) });
  cylV("tank", 198, -48, 1.6, 62, 63.6, { tone: "mid", seg: 14 });
  route("hose", "hoseTank", [[195, -44, 58], [195, -36, 58], [204, -36, 58]], 0.8, { tone: "mid", limp: true, bend: 2.6 });
}
