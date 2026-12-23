// Boîte à fumée coupée : porte, plaque tubulaire avant, collecteur, tuyère, souffleur, cheminée, conduits.
import * as k from "../../../kit/iso-kit.mjs";
import { arc, block, circle, cyl, drum, link, prismX, solid } from "./outils.mjs";
import { AXIS } from "./chaudiere.mjs";

const R = 20.6;

export function build(ctx) {
  const { rod, at, Ln, ball, screws } = ctx;
  const cut = (f) => {
    const a = Math.atan2(f.c[2] - AXIS, f.c[1]);
    return f.c[0] > 155 && f.c[0] < 186 && Math.abs(-f.n[1] * Math.sin(a) + f.n[2] * Math.cos(a)) > 0.97;
  };
  const shell = (x0, x1, a0, a1, opts) => arc({ x0, x1, r0: R, t: 1.2, a0, a1, z: AXIS, ...opts });
  const rings = (x0, x1) => {
    for (const [a0, a1, y, z] of [[120, 270, -18, AXIS], [52.5, 120, 0, AXIS + 18], [-30, 52.5, 18, AXIS], [-90, -60, 4, AXIS - 18], [-60, -30, 13, AXIS - 13]]) solid(ctx, "smokebox", shell(x0, x1, a0, a1), { owner: "smoke", ref: [(x0 + x1) / 2, y, z] });
  };
  rings(151, 152.4);
  rings(152.4, 155);
  solid(ctx, "smokebox", shell(155, 186, 68, 112), { owner: "smoke", cut });
  for (const [a0, a1] of [[112, 193], [193, 270]]) solid(ctx, "smokeboxLining", shell(155, 186, a0, a1, { step: 9 }), { owner: "smoke", cut });
  for (const [a0, a1] of [[-90, -68], [-68, -44]]) solid(ctx, "smokebox", shell(155, 186, a0, a1), { owner: "smoke", cut });
  rings(186, 190);
  // Porte avant, bombée, avec sa fermeture
  drum(ctx, "smokeboxDoor", "x", [0, 0, AXIS], [[190, 19.6], [191.4, 17, 1], [192.8, 12, 1], [193.4, 4], [193.6, 0]], { tone: "hi", owner: "smoke" });
  cyl(ctx, "smokeboxDoor", "x", [0, 0, AXIS], 1.6, 193.4, 195, { tone: "hi", owner: "smoke" });
  for (const a of [0.5, 2.2]) solid(ctx, "smokeboxDoor", [prismX(link([0, AXIS], 0.7, [6 * Math.cos(a), AXIS + 6 * Math.sin(a)], 0.6), 195, 195.8)], { owner: "smoke", bias: 1 });
  // Selle sur laquelle repose la boîte à fumée
  solid(ctx, "saddle", [prismX([[-14, 36.5], [14, 36.5], [11, 44.4], [-11, 44.4]], 156, 188)], { owner: "smoke" });

  // Plaque tubulaire avant : les trous des 176 tubes et des 14 gros tubes (2 rangées)
  const holes = [];
  for (const [row, z] of [[0, 64.6], [1, 69]]) for (let i = 0; i < 7; i++) holes.push([-11.4 + i * 3.8 + row * 0.6, z, 1.6]);
  let n = 0;
  for (let j = 0; n < 176 && j < 12; j++) {
    const z = 62 - j * 1.66;
    const half = Math.sqrt(Math.max(0, 18 ** 2 - (z - AXIS) ** 2)) - 0.9;
    const count = Math.floor((2 * half) / 1.62) + 1;
    for (let i = 0; i < count && n < 176; i++, n++) holes.push([-half + (i * 2 * half) / Math.max(1, count - 1), z, 0.55]);
  }
  for (let j = 0; n < 176; j++) {
    const y = (j % 2 ? 1 : -1) * (15.6 - Math.floor(j / 6) * 1.7);
    holes.push([y, 64 + (Math.floor(j / 2) % 3) * 1.7, 0.55]);
    n++;
  }
  const disc = circle(0, AXIS, 19.3, 40);
  solid(ctx, "frontTubeplate", [prismX(circle(0, AXIS, 17.2, 40), 149, 151)], { owner: "smoke", ref: [150, 0, AXIS] });
  solid(ctx, "frontTubeplate", [prismX(disc, 151, 152.4)], { owner: "smoke", ref: [152.4, 0, AXIS], extra: () => Ln(holes.map(([y, z, r]) => k.pathOf(circle(y, z, r, r > 1 ? 14 : 8).map(([u, v]) => at([152.4, u, v])), true)).join(""), { tone: "lo" }) });

  // Collecteur du surchauffeur, boucles d'éléments et conduits d'admission
  solid(ctx, "header", [block([153, -12, 73.6], [159, 12, 78])], { owner: "smoke", extra: () => screws([-9, -3, 3, 9].map((y) => [159, y, 75.8]), 0.8) });
  solid(ctx, "header", [block([152.4, -13.5, 73.6], [153, -12, 76]), block([152.4, 12, 73.6], [153, 13.5, 76])], { owner: "smoke" });
  for (let i = 0; i < 7; i++) {
    const y = -11.4 + i * 3.8 + 0.3;
    rod("elements", [153.4, y, 69], [152.4, y, 69], 0.4, { owner: "smoke" });
    rod("elements", [153.4, y, 69], [156, y, 73.8], 0.4, { owner: "smoke" });
  }
  // Ils suivent le fond de la boîte pour laisser voir la tuyère.
  for (const s of [-1, 1]) {
    const path = [[157.5, s * 11, 73.6], [155.6, s * 15.6, 62], [163, s * 8.5, 48.6]];
    path.slice(1).forEach((p, i) => {
      rod("steamPipes", path[i], p, 1.2, { owner: "smoke" });
      if (i) ball("steamPipes", path[i], 1.2, { owner: "smoke", bias: 2 });
    });
  }
  // Conduit d'échappement, tuyère, couronne du souffleur
  for (const s of [-1, 1]) rod("exhaustPipe", [178, s * 6, 50], [173.6, s * 2.4, 50], 2, { owner: "smoke" });
  drum(ctx, "blastPipe", "z", [172, 0, 0], [[46.3, 5], [49, 3.8, 1], [60, 3], [62, 3.2]], { tone: "hi", owner: "smoke", bias: 1.2 });
  ctx.ringAt("blower", { o: [172, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, 62, 63.6, 2.6, 4.8, { owner: "smoke" });
  rod("blower", [172, -4.6, 62.8], [157, -12, 62.8], 0.6, { owner: "smoke" });
  rod("blower", [157.4, -12, 62.8], [152.4, -12, 62.8], 0.6, { owner: "smoke" });
  // Bas de cheminée (cloche), cheminée et couronne de cuivre
  drum(ctx, "petticoat", "z", [172, 0, 0], [[70, 7.4], [72, 5.4, 1], [77, 4.4, 1], [AXIS + R - 0.9, 4.6]], { tone: "hi", owner: "smoke" });
  drum(ctx, "chimney", "z", [172, 0, 0], [[AXIS + R, 7.6], [AXIS + R + 1.6, 5.6, 1], [AXIS + R + 4, 5, 1], [96.4, 4.7]], { tone: "hi", owner: "smoke" });
  drum(ctx, "chimneyCap", "z", [172, 0, 0], [[96.4, 4.8], [97.4, 6, 1], [98.6, 6.3, 1], [99.6, 5.6]], { tone: "hi", owner: "smoke", extra: `<path class="bore" d="${k.ring(172, 0, 4.2, 99.6, ctx.P)}"/>` }); // orifice noir
}
