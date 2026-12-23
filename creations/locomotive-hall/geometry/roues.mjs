// Roues : bandages fixes et, par-dessus, la face mobile (rayons, moyeu, contrepoids) ; essieux, ressorts, sabots.
// La face mobile est plate et perpendiculaire à y : sa rotation en isométrique est exacte.
import { circle, cyl, link, prismY, solid } from "./outils.mjs";
import * as G from "../../../kit/lathe.mjs";
import { MOTION } from "../model.mjs";

export const DRIVERS = [-4.4, MOTION.axle, 108]; // x des essieux couplés (arrière, moteur, avant)
export const BOGIE = [148.65, 202];
export const TENDER = [-204.65, -147.5, -90.35];
const AXLE = { drivingWheels: 16.6, bogieWheels: 17, tenderWheels: 19.6 }; // début du bout d'essieu, en y

export function wheel(ctx, id, key, x, r, spokes, { pivotZ = r, counter = false } = {}) {
  const { move, ringAt } = ctx;
  const YF = G.frameOf([x, 0, pivotZ], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  const rim = r * 0.14;
  ringAt(id, YF, 17, 20.6, r - rim, r, { tone: "hi", owner: `${key}tyre` });
  // Roue droite, fixe et discrète : visible sous les longerons.
  ringAt(id, YF, -20.6, -17, r - rim, r, { tone: "lo", owner: `${key}tyreR` });
  const inner = r - rim;
  const hub = r * 0.17;
  move(key, [x, 21, pivotZ], () => {
    const list = [];
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 + 0.1;
      const p = (rr, da) => [x + rr * Math.cos(a + da), pivotZ + rr * Math.sin(a + da)];
      list.push(prismY([p(hub * 0.9, -0.22), p(inner + 0.1, -0.035), p(inner + 0.1, 0.035), p(hub * 0.9, 0.22)], 20.6, 21));
    }
    solid(ctx, id, [...list, prismY(circle(x, pivotZ, hub, 16), 20.6, 21.1)], { tone: "hi", owner: `${key}tyre`, ref: [x, 21, pivotZ] });
    if (counter) {
      // Contrepoids à l'opposé du maneton
      const mid = MOTION.theta + Math.PI;
      const span = 0.85;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = mid - span + (2 * span * i) / 10;
        pts.push([x + inner * Math.cos(a), pivotZ + inner * Math.sin(a)]);
      }
      solid(ctx, "counterweights", [prismY(pts, 21, 21.5)], { tone: "hi", owner: `${key}tyre`, ref: [x, 21.5, pivotZ - 3], bias: 0.5 });
    }
  });
  // Bout d'essieu entre la boîte et le moyeu (l'essieu lui-même est caché entre les longerons)
  cyl(ctx, id, "y", [x, 0, pivotZ], hub * 0.5, AXLE[id], 20.6, { tone: "lo", owner: `${key}tyre` });
}

export function build(ctx) {
  const { box, rod, R } = ctx;
  DRIVERS.forEach((x, i) => wheel(ctx, "drivingWheels", `drive${i + 1}`, x, MOTION.drive, 20, { counter: true }));
  BOGIE.forEach((x, i) => wheel(ctx, "bogieWheels", `bogie${i + 1}`, x, MOTION.bogie, 10)); // nombre de rayons : choix de dessin
  for (const item of R.items) if (item.piece.endsWith("Wheels")) for (const s of item.shapes) s.ground = true;

  // Boîtes d'essieu et ressorts à lames, derrière les roues
  for (const x of DRIVERS) {
    box("axleboxes", [x - 4, 14, 19], [x + 4, 16.6, 27], { tone: "mid", r: 0.6, steps: 2 });
    solid(ctx, "springs", [prismY([[x - 10, 12], [x - 10, 13.4], [x - 1, 11.7], [x - 1, 10]], 14, 16.4), prismY([[x - 1, 10], [x + 1, 10], [x + 1, 19], [x - 1, 19]], 14, 16.4), prismY([[x + 1, 10], [x + 1, 11.7], [x + 10, 13.4], [x + 10, 12]], 14, 16.4)], { tone: "hi", owner: "springs" });
  }
  // Sabots derrière chaque roue couplée et leur timonerie (place schématique)
  for (const x of DRIVERS) {
    const a = (198 * Math.PI) / 180;
    const p = (r, d) => [x + r * Math.cos(a + d), 22.86 + r * Math.sin(a + d)];
    solid(ctx, "brakeBlocks", [prismY([p(22.86, -0.3), p(25.2, -0.3), p(25.2, 0), p(22.86, 0)], 17, 20.4), prismY([p(22.86, 0), p(25.2, 0), p(25.2, 0.3), p(22.86, 0.3)], 17, 20.4)], { tone: "hi", owner: "brake" });
    const top = [x - 23.5, 34.5];
    const bottom = [x - 23.2, 6.5];
    solid(ctx, "brakeRigging", [prismY(link(p(25.6, 0), 0.9, top, 0.9), 16, 17), prismY(link(p(25.6, 0), 0.9, bottom, 0.9), 16, 17)], { tone: "mid", owner: "brake" });
  }
  rod("brakeRigging", [DRIVERS[0] - 23.2, 16.5, 6.5], [DRIVERS[2] - 23.2, 16.5, 6.5], 0.7, { owner: "brake" });
  // Cylindre de frein à vide sous la cabine
  cyl(ctx, "brakeCylinder", "z", [-46, 17.6, 0], 3.2, 14, 29, { tone: "hi", owner: "brake" });
  rod("brakeRigging", [-43, 16.5, 14], [DRIVERS[0] - 23.2, 16.5, 6.5], 0.7, { owner: "brake" });
}
