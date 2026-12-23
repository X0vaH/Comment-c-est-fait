// Corps conique coupé du côté montré : eau, tubes, gros tubes et éléments, prise de vapeur, alimentation par le dessus.
import * as k from "../../../kit/iso-kit.mjs";
import * as A from "../../../kit/audit.mjs";
import { arc, bandLine, block, cyl, drum, solid, } from "./outils.mjs";

export const AXIS = 64.8;
const X0 = 38; // côté foyer
const X1 = 151; // côté boîte à fumée
const END = 149; // bout des tubes, dans la plaque tubulaire avant
export const radius = (x) => 20.95 + ((18.7 - 20.95) * (x - X0)) / (X1 - X0);
const WATER = 77.5;

export function build(ctx) {
  const { rod, put, at } = ctx;
  const t = 1.1;
  const w0 = 46;
  const w1 = 122;
  const shell = (x0, x1, a0, a1, opts = {}) => arc({ x0, x1, r0: radius(x0), r1: radius(x1), t, a0, a1, z: AXIS, len: 13, ...opts });
  // Faces de coupe : les plans radiaux de la fenêtre
  const cut = (f) => {
    const a = Math.atan2(f.c[2] - AXIS, f.c[1]);
    const n = [-Math.sin(a), Math.cos(a)];
    return f.c[0] > w0 && f.c[0] < w1 && Math.abs(f.n[1] * n[0] + f.n[2] * n[1]) > 0.97;
  };
  const bands = (list, a0, a1) => () => list.map((x) => bandLine(ctx, x, radius(x) + 0.02, AXIS, a0, a1) + bandLine(ctx, x + 1.6, radius(x + 1.6) + 0.02, AXIS, a0, a1)).join("");
  // Viroles pleines aux deux bouts, demi-coque au milieu. Chaque virole en deux moitiés : le fond, puis le devant.
  for (const [x0, x1, list] of [[X0, w0, [40.5]], [w1, X1, [123.5, 147]]]) {
    // Quatre secteurs (fond, dessus, devant, dessous) pour que les tubes se rangent entre eux.
    for (const [a0, a1, y, z] of [[120, 270, -18, AXIS], [52.5, 120, 0, AXIS + 18], [-30, 52.5, 18, AXIS], [-90, -58, 4, AXIS - 18], [-58, -30, 12, AXIS - 13]]) solid(ctx, "boilerShell", shell(x0, x1, a0, a1), { owner: "boiler", ref: [(x0 + x1) / 2, y, z], extra: bands(list, a0, a1) });
  }
  solid(ctx, "boilerShell", shell(w0, w1, 68, 112), { owner: "boiler", cut, extra: bands([75, 104], 68, 112) });
  solid(ctx, "boilerLining", shell(w0, w1, 112, 270, { step: 9 }), { owner: "boiler", cut });
  solid(ctx, "boilerShell", shell(w0, w1, -90, -46), { owner: "boiler", cut, extra: bands([75, 104], -90, -46) });
  // Eau : paroi du fond, sous le niveau
  const level = (Math.asin((WATER - AXIS) / 18.6) * 180) / Math.PI;
  solid(ctx, "boilerWater", arc({ x0: w0, x1: w1, r0: radius(w0) - t, r1: radius(w1) - t, t: 0.35, a0: 180 - level, a1: 268, z: AXIS, step: 9 }), { owner: "boiler" });

  // Tubes : ceux qui se voient, sur le pourtour du faisceau, jusqu'à la plaque tubulaire avant
  const tube = (y, z, r) => {
    for (const [x0, x1] of [[w0, w1], [w1, END]]) cyl(ctx, "tubes", "x", [0, y, z], r, x0, x1, { tone: "hi", owner: "tubes" });
  };
  for (let i = 0; i < 8; i++) {
    const z = 49.6 + i * 1.62;
    const half = Math.sqrt(Math.max(0, 16.6 ** 2 - (z - AXIS) ** 2));
    for (const [j, y] of [half, half - 1.75].entries()) if (y > 0) tube(y - (i % 2) * 0.5 - j * 0.1, z - j * 0.05, 0.62);
    for (const y of [-half, -half + 1.75]) tube(y, z, 0.62);
  }
  // Gros tubes (2 rangées de 7) ouverts sur le dessus, avec leurs éléments de surchauffe
  for (const [row, z] of [[0, 64.6], [1, 69]]) {
    for (let i = 0; i < 7; i++) {
      const y = -11.4 + i * 3.8 + row * 0.6;
      solid(ctx, "flues", arc({ x0: w0, x1: END, r0: 1.6, t: 0.3, a0: 115, a1: 340, y, z, step: 45, len: 200 }), { owner: "tubes" });
      for (const dz of [-0.45, 0.45]) cyl(ctx, "elements", "x", [0, y, z + dz], 0.34, w0, END, { tone: "hi", owner: "tubes", bias: -0.5 });
    }
  }
  // Niveau de l'eau : nappe translucide
  const pts = [];
  for (const x of [w0, w1]) for (const s of [-1, 1]) pts.push([x, s * Math.sqrt((radius(x) - t - 0.2) ** 2 - (WATER - AXIS) ** 2), WATER]);
  const quad = [pts[0], pts[1], pts[3], pts[2]];
  put("boilerWater", [(w0 + w1) / 2, 6, WATER], `<path class="iso-fill" fill-opacity=".22" d="${k.pathOf(quad.map(at), true)}"/>${ctx.Ln(k.pathOf(quad.map(at), true), { tone: "mid", className: "waterline" })}`, [A.prism({ o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, quad.map(([x, y]) => [x, y]), WATER - 0.05, WATER)], { owner: "boiler" });

  // Prise de vapeur, soupape du régulateur, tuyau principal (emplacement schématique)
  solid(ctx, "regulatorValve", [block([109, -3, 79.4], [117, 3, 82.4])], { owner: "steam" });
  cyl(ctx, "regulatorValve", "z", [113, 0, 0], 1.6, 82.4, 83.2, { tone: "hi", owner: "steam" });
  for (const [x0, x1] of [[117, w1], [w1, END]]) rod("mainSteamPipe", [x0, 0, 80.8], [x1, 0, 80.8], 1.5, { owner: "steam" });
  rod("mainSteamPipe", [153.2, 0, 80.8], [154.6, 0, 78.6], 1.3, { owner: "steam" });
  rod("regulatorRod", [-28.6, -8, 81], [36, -8, 81], 0.6, { owner: "steam" });
  for (const [x0, x1] of [[38, w0], [w0, 105]]) rod("regulatorRod", [x0, -8, 81], [x1, -8, 81], 0.6, { owner: "steam" });
  rod("regulatorRod", [105, -8, 81], [109.4, -2.5, 81], 0.6, { owner: "steam", bias: 2 });
  // Alimentation par le dessus : plateaux dans la vapeur
  solid(ctx, "feedTrays", [block([84, -6, 81.4], [98, 6, 82])], { owner: "steam" });
  solid(ctx, "feedTrays", [block([86, -6, 78.8], [100, 6, 79.4])], { owner: "steam" });
  solid(ctx, "feedTrays", [block([91, -1, 79.4], [92, 0, 81.4])], { owner: "steam" });
  solid(ctx, "feedTrays", [block([91, -12.3, 78.8], [92, -6, 79.4])], { owner: "steam" });

  // Sur le dessus : couvre-soupapes en laiton (pas de dôme), clapets, sifflets
  const top = (x) => AXIS + radius(x) - 0.25;
  drum(ctx, "safetyCasing", "z", [91, 0, 0], [[top(91), 6.4], [top(91) + 2.4, 4.6, 1], [top(91) + 6, 3.6, 1], [top(91) + 10, 3.9, 1], [top(91) + 12, 4.3]], { tone: "hi", owner: "top" });
  cyl(ctx, "safetyCasing", "z", [91, 0, 0], 2.4, top(91) + 12, top(91) + 13.2, { tone: "mid", owner: "top" });
  cyl(ctx, "topFeed", "y", [91, 0, top(91) + 1.6], 1.7, 4.6, 9, { tone: "hi", owner: "top" });
  cyl(ctx, "topFeed", "y", [91, 0, top(91) + 1.6], 1.7, -9, -4.6, { tone: "hi", owner: "top" });
  // tuyau d'alimentation sur le flanc du fond et, devant, sous la fenêtre
  rod("feedPipe", [91, 8, top(91) + 1], [91, 8.6, 83.4], 0.9, { owner: "top" });
}
