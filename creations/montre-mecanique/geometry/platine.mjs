// Platine (37,2 mm), vue côté cadran : creusures, rubis de pivot et amortisseur du dessous.
import { LAYER } from "../model.mjs";
import { P, circle, disc, plate, rad, ring, screw, trace } from "./outils.mjs";

export function build(ctx) {
  const Y = LAYER.plate;
  const y = Y + 4;
  const O = [0, 0];
  const notch = 9;
  const edge = [...circle(O, 93, 72, rad(8)).slice(0, 69), [93 * Math.cos(rad(-notch / 2)), -7], [62, -7], [62, 7], [93, 7]];
  const hole = (c, r) => trace(ctx, circle(c, r, 32), y);
  const extra = hole(O, 82) + hole(P.barrel, 40) + hole(P.balance, 27) + hole(P.second, 12) + hole(P.third, 9) + hole(O, 19);
  plate(ctx, "mainPlate", [edge], Y - 4, y, { extra, owner: "plate" });
  for (const c of [O, P.third, P.second, P.escape, P.pallet]) ring(ctx, "plateJewels", c, 1.6, 4.2, y, y + 1.6, { owner: "plate" });
  ring(ctx, "plateJewels", P.barrel, 4, 7, y, y + 1.6, { owner: "plate" });
  ring(ctx, "lowerShock", P.balance, 5, 9, y, y + 2, { owner: "plate" });
  disc(ctx, "lowerShock", P.balance, 2.4, y, y + 3, { owner: "plate" });
  for (const a of [70, 195, 310]) screw(ctx, "mainPlate", [74 * Math.cos(rad(a)), 74 * Math.sin(rad(a))], y, 3.5, { owner: "plate", angle: rad(a + 40) });
}
