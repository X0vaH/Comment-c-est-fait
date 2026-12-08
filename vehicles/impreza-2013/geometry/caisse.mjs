// Caisse : plancher, bas de caisse, longerons, tablier, passages de roue, berceaux, coffre.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";

export function build(ctx) {
  const { FA, P, Ln, Dots, box, discAt, seam, outline, screws, FLOOR_TOP } = ctx;
  const FLOOR_Z = 22;
  for (const s of [-1, 1]) {
    box("floor", [-112, s * 13, FLOOR_Z], [103, s * 62, FLOOR_TOP], {
      tone: "lo",
      r: 2,
      bevel: 0,
      extra: (plan) => Ln([-60, -10, 50].map((x) => k.lineOnTop([x, plan.y], [x, plan.y + plan.d], FLOOR_TOP, P)).join(""), { tone: "faint" }),
    });
    box("sill", [-96, s * 62, 18], [104, s * 74, 32], { tone: "mid", r: 2, steps: 4, bevel: 0.8, inner: (plan) => seam(plan, 25, 4), extra: (plan) => screws([-80, -40, 0, 40, 80].map((x) => [x, plan.y + plan.d / 2, 32])) });
    // Remontée arrière du plancher (passage de l'arbre au centre)
    box("floor", [-114, s * 13, FLOOR_Z], [-112, s * 62, 44], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
    // Longerons avant, tablier, passages de roue et tourelles
    box("rail", [103, s * 42, 42], [214, s * 50, 52], { tone: "mid", r: 1.5, inner: (plan) => seam(plan, 47), extra: (plan) => screws((s > 0 ? [110, 120, 170] : [105, 122, 186]).map((x) => [x, plan.y + 4, 52])) });
    box("firewall", [100, s * 15, FLOOR_TOP], [103, s * 62, 53.6], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
    box("apron", [119, s * 45, 52], [147, s * 47, 82], { tone: "lo", r: 0.3, steps: 2, bevel: 0 });
    box("tower", [126, s * 45, 82], [147, s * 66, 85], { tone: "mid", r: 3, steps: 4, bevel: 0.6, extra: screws([[-5, -4], [5, -4], [0, 5]].map(([dx, dy]) => [FA + dx, s * (58 + dy), 85]), 0.5) + Ln(k.ring(FA, s * 58, 4, 85, P, 20), { tone: "lo" }) });
    box("crash", [214, s * 42, 42], [222, s * 50, 52], { tone: "mid", r: 1, steps: 2, bevel: 0.3 });
    // Arrière : longerons, passages, tourelles, absorbeurs
    box("rail", [-205, s * 44, 38], [-114, s * 52, 44], { tone: "mid", r: 1.5, inner: (plan) => seam(plan, 41) });
    box("apron", [-148, s * 44, 44], [-108, s * 46, 74], { tone: "lo", r: 0.3, steps: 2, bevel: 0 });
    box("tower", [-142, s * 44, 74], [-116, s * 64, 77], { tone: "mid", r: 3, steps: 4, bevel: 0.6, extra: screws([[-4, -4], [4, -4], [0, 4]].map(([dx, dy]) => [-131 + dx, s * (58 + dy), 77]), 0.5) });
    box("crash", [-210, s * 44, 38], [-205, s * 52, 44], { tone: "mid", r: 1, steps: 2, bevel: 0.3 });
  }
  // Tablier : partie haute gardée derrière le servofrein et les pédales, le reste coupé à mi-hauteur
  box("firewall", [100, 22, 53.6], [103, 46, 72], { tone: "lo", r: 0.4, steps: 2, bevel: 0 });
  box("bumperF", [222, -66, 38], [226, 66, 52], { tone: "mid", r: 2, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 45, 4) });
  box("bumperR", [-214, -56, 36], [-210, 56, 46], { tone: "mid", r: 2, steps: 4, bevel: 0.5, inner: (plan) => seam(plan, 41, 4) });
  // Coffre et roue de secours
  box("trunk", [-205, -52, 36.4], [-150, 52, 38], { tone: "lo", r: 4, steps: 4, bevel: 0, extra: (plan) => outline(k.insetPlan(plan, 4), 38, 4) });
  {
    // Galette T125/80D16 (Ø 606 mm) ramenée à Ø 560 mm : la barre stabilisatrice arrière passe juste devant
    const F = G.frameOf([-181.4, 0, 38], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    discAt("spare", F, 0, 9, 28, { tone: "mid", extra: Ln(G.circleOf(F, 9, 20, P) + G.circleOf(F, 9, 13, P), { tone: "faint" }) + Dots(G.dotsOf(F, 9, 4, 5, P, { all: true }), { size: 0.45 }) });
  }
  // Berceau avant : traverse et pattes vers les longerons
  box("crossF", [106, -50, 18], [114, 50, 21], { tone: "mid", r: 1.5, extra: screws([-30, -10, 10, 30].map((y) => [110, y, 21])) });
  for (const s of [-1, 1]) box("crossF", [106, s * 42, 21], [114, s * 50, 42], { tone: "mid", r: 1, steps: 2 });
  // Berceau arrière : deux poutres sous les longerons et une traverse arrière
  for (const s of [-1, 1]) box("crossR", [-146, s * 40, 35], [-116, s * 48, 38], { tone: "mid", r: 1.5, extra: screws([-140, -122].map((x) => [x, s * 44, 38])) });
  box("crossR", [-150, -44, 35], [-146, 44, 38], { tone: "mid", r: 1, steps: 2 });
  // Support de radiateur : montants sur les longerons, montants bas contre leurs flancs, traverse basse sous le radiateur
  for (const s of [-1, 1]) {
    box("radsup", [203, s * 42, 52], [210, s * 50, 70], { tone: "mid", r: 1, steps: 2 });
    box("radsup", [203, s * 38, 26], [210, s * 42, 52], { tone: "mid", r: 0.6, steps: 2 });
  }
  box("radsup", [203, -38, 26], [210, 38, 30], { tone: "mid", r: 1, steps: 2 });
  box("radsup", [203, -50, 70], [210, 50, 72], { tone: "mid", r: 1, steps: 2, extra: screws([-46, 46].map((y) => [206.5, y, 72])) });
}
