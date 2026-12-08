// Roues, freins, porte-moyeux.
import * as k from "../../../kit/iso-kit.mjs";
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";
import { TIRE } from "../model.mjs";

export function build(ctx) {
  const { TAU, FA, RA, TF, TRR, WZ, HALF, P, at, S, Ln, Dots, put, box, discAt, prism, ball, cylV, ringAt, route, tireHalves, FLOOR_TOP, NEAR, SPIN } = ctx;
  const RIM_FACE = 9.05;
  function tireProfile() {
    return [[-HALF, TIRE.rim], [-HALF, TIRE.radius - 3, 1], [-HALF + 2, TIRE.radius - 0.6, 1], [-HALF + 5, TIRE.radius, 1], [HALF - 5, TIRE.radius, 1], [HALF - 2, TIRE.radius - 0.6, 1], [HALF, TIRE.radius - 3, 1], [HALF, TIRE.rim]];
  }
  function windowsAt(F, s, phase) {
    const out = [];
    for (let i = 0; i < 5; i++) {
      const a0 = phase + (i / 5) * TAU + 0.16;
      const a1 = phase + ((i + 1) / 5) * TAU - 0.16;
      const pts = [];
      for (let t = 0; t <= 8; t++) pts.push(at(G.pointOf(F, s, 16.5, a0 + ((a1 - a0) * t) / 8)));
      for (let t = 8; t >= 0; t--) pts.push(at(G.pointOf(F, s, 7.5, a0 + 0.12 + ((a1 - a0 - 0.24) * t) / 8)));
      out.push(k.pathOf(pts, true));
    }
    return out.join("");
  }
  const arcPoly = (r0, r1, a0, a1, n = 8) => {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([r1 * Math.cos(a0 + ((a1 - a0) * i) / n), r1 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
    for (let i = n; i >= 0; i--) pts.push([r0 * Math.cos(a0 + ((a1 - a0) * i) / n), r0 * Math.sin(a0 + ((a1 - a0) * i) / n)]);
    return pts;
  };
  for (const [x, s, rear] of [[FA, 1, false], [RA, 1, true], [FA, -1, false], [RA, -1, true]]) {
    const T = rear ? TRR : TF;
    const cy = s * T;
    const own = `wheel${rear ? "R" : "F"}${s}`;
    const F = G.frameOf([x, cy, WZ], [0, s, 0], [1, 0, 0], [0, 0, 1]);
    const prof = tireProfile();
    const tread = k.fadedSvg(G.ribsOf(F, -HALF + 5, HALF - 5, TIRE.radius, 64, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" });
    tireHalves(F, [x, cy, WZ], prof, S(G.lathe(prof, F, P, { smooth: true }), { tone: "hi", inner: Ln(G.arcOf(F, 0, TIRE.radius, P), { tone: "faint" }) }) + tread, `tire${rear ? "R" : "F"}${s}`);
    if (s > 0) {
      const frames = [];
      for (let f = 0; f < SPIN; f++) {
        const phase = (f / SPIN) * (TAU / 5);
        frames.push(`<g data-frame="${f}"${f ? ' style="display:none"' : ""}><path class="iso-shade" data-shade="0" d="${windowsAt(F, RIM_FACE, phase)}"/>${Ln(windowsAt(F, RIM_FACE, phase), { tone: "lo" })}${Dots(G.dotsOf(F, RIM_FACE + 0.8, 5, 5, P, { all: true, phase: phase + TAU / 10 }), { size: 0.6, tone: "hi" })}</g>`);
      }
      const rim = S(G.disc(RIM_FACE - 1, RIM_FACE, TIRE.rim, F, P), { tone: "hi", inner: Ln(G.circleOf(F, RIM_FACE, TIRE.rim - 2.4, P), { tone: "lo" }) });
      put("rim", G.pointOf(F, RIM_FACE, 0, 0), rim, [A.disc(F, RIM_FACE - 1, RIM_FACE, TIRE.rim)], { owner: own, bias: 0.5 });
      const cap = S(G.disc(RIM_FACE, RIM_FACE + 0.8, 6, F, P), { tone: "mid" }) + S(G.disc(RIM_FACE + 0.8, RIM_FACE + 1.4, 2.4, F, P), { tone: "hi" });
      put("hub", G.pointOf(F, RIM_FACE + 1, 0, 0), `${cap}<g data-spin="${NEAR.length}">${frames.join("")}</g>`, [A.disc(F, RIM_FACE, RIM_FACE + 0.8, 6), A.disc(F, RIM_FACE + 0.8, RIM_FACE + 1.4, 2.4), A.disc(F, RIM_FACE, RIM_FACE + 0.05, 16.5)], { owner: own, bias: 1 });
      NEAR.push({ x, rear });
    } else {
      discAt("rim", F, RIM_FACE - 1, RIM_FACE, TIRE.rim, { tone: "mid", extra: Ln(G.circleOf(F, RIM_FACE - 1, 6.5, P), { tone: "lo" }), owner: own });
    }
    // Moyeu, disque, bride, étrier
    discAt("hub", F, 2, RIM_FACE - 1, 6.5, { tone: "mid", owner: own });
    const dr = rear ? 13.3 : 13.85; // disques 266 / 277 mm
    const d0 = rear ? 1 : -0.4;
    put("disc", G.pointOf(F, (d0 + 2) / 2, 0, 0), S(G.disc(d0, 2, dr, F, P), { tone: "hi", inner: Ln(G.circleOf(F, d0, dr - 3.6, P), { tone: "lo" }) }) + (rear ? "" : Ln(G.spokesOf(F, d0, dr - 3.2, dr - 0.6, 36, P), { tone: "faint" })), [A.disc(F, d0, 2, dr)], { owner: own });
    discAt("hub", F, -2, d0, 4.5, { tone: "mid", owner: own, extra: Dots(G.dotsOf(F, d0, 3.2, 5, P, { all: true }), { size: 0.45, tone: "hi" }) });
    const a = Math.PI * (125 / 180);
    const half = 4.5 / 15;
    prism("caliper", F, arcPoly(dr + 0.08, dr + 2.8, a - half, a + half), -1.8, 3.4, { tone: "hi", bias: 0.5 });
    // Plaquettes avant : une de chaque côté du disque, sous le pont de l'étrier (formes schématiques).
    // Aucune plaquette ni mâchoire arrière : disques ou tambours à confirmer sur la voiture.
    if (!rear) for (const [s0, s1] of [[d0 - 1.2, d0], [2, 3.2]]) prism("pad", F, arcPoly(dr - 3.4, dr - 0.2, a - half + 0.02, a + half - 0.02), s0, s1, { tone: "mid", owner: own });
    // Roulement de roue autour du moyeu, contre la fusée
    ringAt("wbear", F, -4, -2, 4.55, 6.2, { tone: "hi", owner: own });
    // Capteur de vitesse de roue sur la face intérieure de la fusée, et son fil jusqu'au passage de roue
    if (rear) {
      box("wss", [RA - 2, s * 52, 37], [RA + 0.4, s * 54, 40], { tone: "hi", r: 0.4, steps: 2 });
      route("wss", `wssR${s}`, [[RA - 0.8, s * 53, 40], [RA - 0.8, s * 53, 49], [RA - 0.8, s * 46, 49]], 0.35, { tone: "lo", limp: true, bend: 3 });
    } else {
      box("wss", [FA - 3.9, s * 52, 36], [FA - 1.7, s * 54, 39], { tone: "hi", r: 0.4, steps: 2 });
      route("wss", `wssF${s}`, [[FA - 3, s * 52, 37.5], [FA - 3, s * 50.7, 37.5], [FA - 3, s * 50.7, 58], [FA - 3, s * 47, 58]], 0.35, { tone: "lo", limp: true, bend: 3 });
      // Rotule inférieure sous la fusée avant
      cylV("balljt", FA - 1, s * 57, 2.2, 15.4, 17, { tone: "hi", seg: 16, owner: `balljt${s}` });
      ball("balljt", [FA - 1, s * 57, 14], 1.7, { tone: "mid", owner: `balljt${s}` });
    }
    // Fusée (porte-moyeu) : de la rotule basse (~170 mm) au pied de jambe ou d'amortisseur
    if (rear) box("knuckleR", [RA - 6, s * 54, 17], [RA + 6, s * (T - 4), 41.6], { tone: "mid", r: 1.5 });
    else box("knuckle", [FA - 4, s * 54, 17], [FA + 6, s * (T - 4), 41.6], { tone: "mid", r: 1.5 });
  }
}
