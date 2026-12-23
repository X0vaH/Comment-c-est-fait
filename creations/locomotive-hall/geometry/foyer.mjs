// Foyer Belpaire coupé par le milieu (moitié droite seulement) : double paroi, grille, feu, voûte, porte.
import * as k from "../../../kit/iso-kit.mjs";
import { block, circle, cyl, prismX, prismY, rect, solid } from "./outils.mjs";

export function build(ctx) {
  const { rod, at, Ln } = ctx;
  const cut = (f) => f.n[1] > 0.99 && f.c[1] > -0.1;
  const own = "firebox";
  // Enveloppe extérieure : ciel, flanc droit (évasé), face arrière et plaque avant (« gorge »). Une pièce par paroi.
  const flank = (x0, x1) => [
    prismX(rect(-22, 58, -20, 86), x0, x1),
    prismX([[-15.5, 51], [-13.5, 51], [-20, 58], [-22, 58]], x0, x1),
    prismX(rect(-15.5, 42, -13.5, 51), x0, x1),
  ];
  for (const [x0, x1] of [[-28.6, -6], [-6, 14], [14, 36]]) {
    solid(ctx, "outerFirebox", flank(x0, x1), { cut, owner: own, ref: [(x0 + x1) / 2, -18, 65] });
    solid(ctx, "outerFirebox", [prismX(rect(-22, 86, 0, 88), x0, x1)], { cut, owner: own, ref: [(x0 + x1) / 2, -6, 87] });
  }
  const wall = (x0, x1) => [prismX([[-22, 58], [0, 58], [0, 88], [-22, 88]], x0, x1), prismX([[-15.5, 51], [0, 51], [0, 58], [-22, 58]], x0, x1), prismX(rect(-15.5, 42, 0, 51), x0, x1)];
  solid(ctx, "outerFirebox", wall(-30.6, -28.6), { cut, owner: own, ref: [-29.6, -8, 70], extra: () => Ln(k.pathOf([at([-28.6, -20, 86]), at([-28.6, -0.6, 86])]), { tone: "faint" }) });
  solid(ctx, "outerFirebox", wall(36, 38), { cut, owner: own, ref: [37, -8, 66] });
  // Cadre de base : ferme la lame d'eau
  solid(ctx, "foundationRing", [block([-28.6, -13.5, 42], [36, -11.6, 44]), block([-28.6, -11.6, 42], [-25.6, 0, 44]), block([33, -11.6, 42], [36, 0, 44])], { cut, owner: own });

  // Foyer intérieur en cuivre : ciel, flanc, plaque arrière
  solid(ctx, "innerFirebox", [prismX(rect(-19, 74, 0, 75.5), -25.6, 33)], { cut, owner: own, ref: [3, -6, 75] });
  solid(ctx, "innerFirebox", [prismX(rect(-19, 58, -17.6, 74), -25.6, 33), prismX([[-12.6, 51.6], [-11.2, 51.6], [-17.6, 58], [-19, 58]], -25.6, 33), prismX(rect(-12.6, 44, -11.2, 51.6), -25.6, 33)], { cut, owner: own, ref: [3, -12, 66] });
  solid(ctx, "innerFirebox", [prismX([[-19, 58], [0, 58], [0, 75.5], [-19, 75.5]], -26.8, -25.6), prismX([[-12.6, 51.6], [0, 51.6], [0, 58], [-19, 58]], -26.8, -25.6), prismX(rect(-12.6, 44, 0, 51.6), -26.8, -25.6)], { cut, owner: own, ref: [-26, -8, 62] });
  // Plaque tubulaire arrière (côté foyer)
  solid(ctx, "rearTubeplate", [prismX([[-19, 58], [0, 58], [0, 75.5], [-19, 75.5]], 33, 34.8), prismX([[-12.6, 51.6], [0, 51.6], [0, 58], [-19, 58]], 33, 34.8), prismX(rect(-12.6, 44, 0, 51.6), 33, 34.8)], { cut, owner: own, ref: [34, -8, 62] });
  // Eau entre les deux parois, vue dans la coupe
  solid(ctx, "boilerWater", [block([-28.6, -1.4, 75.6], [36, -0.5, 79])], { owner: own, bias: 1 });
  solid(ctx, "boilerWater", [block([-28.6, -1.4, 44], [-26.8, -0.5, 75.6])], { owner: own, bias: 1 });
  solid(ctx, "boilerWater", [block([34.8, -1.4, 44], [36, -0.5, 75.6])], { owner: own, bias: 1 });
  // Entretoises et tirants de ciel
  for (let x = -20; x <= 30; x += 7.2) cyl(ctx, "stays", "z", [x, -2.6, 0], 0.55, 75.5, 86, { tone: "hi", owner: own });
  for (let x = -20; x <= 30; x += 7.2) cyl(ctx, "stays", "z", [x, -11, 0], 0.55, 75.5, 86, { tone: "mid", owner: own });
  for (const z of [48, 55, 63, 70]) for (const [x0, x1] of [[-28.6, -26.8], [34.8, 36]]) cyl(ctx, "stays", "x", [0, -3.4, z], 0.7, x0, x1, { tone: "hi", owner: own });
  for (const x of [-9, 14]) cyl(ctx, "fusiblePlugs", "z", [x, -6.5, 0], 1.3, 72.6, 74, { tone: "hi", owner: own });

  // Grille inclinée (barreaux)
  const gz = (x) => 53 + ((47 - 53) * (x + 25.6)) / 58.6;
  for (let y = -11; y < -0.5; y += 2.2) solid(ctx, "grate", [prismY([[-25.6, gz(-25.6) - 1.3], [33, gz(33) - 1.3], [33, gz(33)], [-25.6, gz(-25.6)]], y, y + 1.3)], { owner: own, ref: [4, y + 1.3, 49] });
  // Lit de charbon et flammes
  const bed = [-25.6, -12, 2, 18, 33];
  const height = [3, 3, 2.6, 2.4, 2];
  solid(ctx, "fireCoal", bed.slice(1).map((x, i) => prismY([[bed[i], gz(bed[i])], [x, gz(x)], [x, gz(x) + height[i + 1]], [bed[i], gz(bed[i]) + height[i]]], -11, -3.4)), { tone: "mid", owner: own, ref: [4, -3.4, 52], extra: () => ctx.Dots(Array.from({ length: 40 }, (_, i) => at([-23 + i * 1.38, -3.4, gz(-23 + i * 1.38) + 0.6 + ((i * 7) % 5) * 0.4])), { size: 0.9, tone: "mid" }) });
  const flames = [];
  for (let i = 0; i < 8; i++) {
    const x = -23 + i * 6.8;
    const x2 = x + 6.4;
    const mid = x + 1.8 + (i % 3) * 1.3;
    const lift = 4.6 + ((i * 3) % 4) * 1.2;
    flames.push(prismY([[x, gz(x)], [x2, gz(x2)], [x2 + 0.2, gz(x2) + 2.2], [mid + 2.2, gz(mid) + lift * 0.72], [mid + 1.6, gz(mid) + lift], [x + 2, gz(x) + lift * 0.7], [x + 0.2, gz(x) + 2.6]], -3 + (i % 2) * 0.8, -1.8 + (i % 2) * 0.8));
  }
  solid(ctx, "fire", flames, { tone: "lo", owner: own, ref: [4, -1.4, 56] });
  // Cendrier et registres
  solid(ctx, "ashpan", [prismY([[-20, 40], [27, 40], [31, gz(31) - 1.3], [-24, gz(-24) - 1.3]], -11, -1)], { owner: own, ref: [4, -1, 42] });
  solid(ctx, "damper", [prismY([[27, 40], [31, 37.6], [31.8, 39]], -11, -1)], { owner: own, bias: 24 });
  solid(ctx, "damper", [prismY([[-20, 40], [-24, 38.4], [-24.6, 39.6], [-20.6, 41.2]], -11, -1)], { owner: own, bias: 24 });
  rod("damper", [-24, -2, 39.2], [-34, -2, 37.2], 0.5, { owner: own });

  // Voûte en briques, appuyée à la plaque tubulaire
  const a = [33, 57];
  const b = [8, 66];
  const brick = [];
  for (let i = 0; i < 5; i++) {
    const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const q = (t) => [p(t)[0] + 0.9, p(t)[1] + 2.6];
    brick.push(prismY([p(i / 5), p((i + 1) / 5), q((i + 1) / 5), q(i / 5)], -17.6, -1.6));
  }
  solid(ctx, "brickArch", brick, { owner: own, ref: [20, -1.6, 63], extra: () => Ln([1, 2, 3, 4].map((i) => { const x = a[0] + ((b[0] - a[0]) * i) / 5; const z = a[1] + ((b[1] - a[1]) * i) / 5; return k.pathOf([at([x, -1.6, z]), at([x + 0.9, -1.6, z + 2.6])]); }).join(""), { tone: "mid" }) });
  // Porte du foyer (cadre, ouverture, volet) et déflecteur
  cyl(ctx, "fireDoor", "x", [0, -6.6, 62], 5.6, -25.6, -24.4, { tone: "hi", owner: own, bias: 1, extra: Ln(k.pathOf(circle(-6.6, 62, 4).map(([y, z]) => at([-24.4, y, z])), true), { tone: "mid" }) });
  solid(ctx, "fireDoor", [prismX(rect(-10.4, 56.6, -2.8, 59.8), -24.4, -23.6)], { owner: own, bias: 2 });
  solid(ctx, "deflector", [prismY([[-24.4, 66.8], [-16, 62.4], [-15.4, 63.4], [-24.4, 68.4]], -11, -2)], { owner: own, ref: [-20, -2, 66], bias: 1 });
}
