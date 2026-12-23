// Côté cadran de la platine : minuterie (réduction 1:12), remontoir et mise à l'heure (position 1, remontage).
// Formes schématiques ; dentures du remontoir et des renvois indisponibles (dessinées, jamais affichées).
import { AXIS, LAYER, MOTION } from "../model.mjs";
import { TAU, U, circle, disc, gear, plate, polar, rad, ring, screw, towards, windows } from "./outils.mjs";
import * as k from "../../../kit/iso-kit.mjs";

const O = [0, 0];
const T = MOTION.teeth;
const M1 = 0.15; // module chaussée / minuterie (mm), choix de dessin
const M2 = (M1 * (T.cannon + T.minute)) / (T.minutePinion + T.hour); // même entraxe
const D = (M1 * (T.cannon + T.minute)) / 2 * U;
const MINUTE = polar(O, D, rad(-40));

export function build(ctx) {
  const Y = LAYER.motion;
  const back = Y - 6;
  const front = Y + 2;
  const a = towards(O, MINUTE);
  const wheel = (id, key, c, pts, holes, y, owner) => ctx.move(key, [c[0], y + 2.4, c[1] + AXIS], () => plate(ctx, id, [pts, ...holes], y, y + 2.4, { owner }));

  // Niveau arrière : chaussée et roue de minuterie ; niveau avant : pignon de minuterie et roue des heures
  wheel("cannonPinion", "cannon", O, gear(O, T.cannon, M1, a), [circle(O, 2, 12)], back + 1.2, "cannon");
  wheel("minuteWheel", "minuteWheel", MINUTE, gear(MINUTE, T.minute, M1, a + Math.PI + Math.PI / T.minute), windows(MINUTE, 4, 10, 4, 2.6), back, "minute");
  const b = towards(MINUTE, O);
  wheel("hourWheel", "hourWheel", O, gear(O, T.hour, M2, b + Math.PI + Math.PI / T.hour), windows(O, 5.5, 11, 5, 2.4), front, "hour");
  wheel("minutePinion", "minutePinion", MINUTE, gear(MINUTE, T.minutePinion, M2, b), [], front + 1.2, "minute");
  ctx.rod("minutePinion", [MINUTE[0], back + 2.4, MINUTE[1] + AXIS], [MINUTE[0], front + 1.2, MINUTE[1] + AXIS], 1.4, { owner: "minute" });
  ring(ctx, "cannonPinion", O, 2, 3.4, back + 3.6, front - 0.5, { owner: "cannon" });
  ring(ctx, "hourWheel", O, 3.8, 5, front + 2.4, Y + 8, { owner: "hour" });

  // Renvois vers la roue de minuterie
  const minutePhase = a + Math.PI + Math.PI / T.minute;
  const pitch = (n) => (M1 * U * n) / 2;
  const setting = polar(MINUTE, pitch(T.minute + T.setting), rad(-5));
  const inter = polar(setting, pitch(2 * T.setting), rad(32));
  // Phase d'une roue menée : un creux face à la dent de la roue menante
  const facing = (from, to, phase, n1, n2) => towards(to, from) - ((phase - towards(from, to)) * n1) / n2 + Math.PI / n2;
  const settingPhase = facing(MINUTE, setting, minutePhase, T.minute, T.setting);
  wheel("settingWheel", "settingWheel", setting, gear(setting, T.setting, M1, settingPhase), [circle(setting, 2, 12)], back, "setting");
  wheel("intermediateWheel", "intermediateWheel", inter, gear(inter, T.setting, M1, facing(setting, inter, settingPhase, T.setting, T.setting)), [circle(inter, 2, 12)], back, "inter");

  // Tige (axe à 3 h), pignons et couronne ; la tige et ses pièces restent immobiles
  const stem = Y + 14;
  const along = (id, x0, x1, r, opts) => ctx.rod(id, [x0, stem, AXIS], [x1, stem, AXIS], r, { owner: "stem", ...opts });
  along("stem", 42, 57, 2.4);
  along("stem", 90, 122, 3);
  const teeth = (x0, x1, r) => {
    let d = "";
    for (let i = 0; i < 14; i++) {
      const t = (i / 14) * TAU;
      const at = (x) => [x, stem + r * Math.cos(t), AXIS + r * Math.sin(t)];
      if (Math.cos(t) * ctx.V[1] + Math.sin(t) * ctx.V[2] > 0.15) d += k.pathOf([ctx.at(at(x0)), ctx.at(at(x1))]);
    }
    return ctx.Ln(d, { tone: "lo" });
  };
  along("slidingPinion", 57, 63, 8, { extra: teeth(57, 63, 8) });
  along("slidingPinion", 63, 68, 4.5);
  along("slidingPinion", 68, 74, 7, { extra: teeth(68, 74, 7) });
  along("windingPinion", 74, 90, 9, { extra: teeth(74, 90, 9) });
  // Couronne cannelée au bout de la tige
  let knurl = "";
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * TAU;
    if (Math.cos(t) * ctx.V[1] + Math.sin(t) * ctx.V[2] < 0.1) continue;
    const at = (x) => [x, stem + 17 * Math.cos(t), AXIS + 17 * Math.sin(t)];
    knurl += k.pathOf([ctx.at(at(126)), ctx.at(at(140))]);
  }
  along("crown", 122, 126, 9);
  along("crown", 126, 140, 17, { extra: ctx.Ln(knurl, { tone: "lo" }) });
  along("crown", 140, 143, 12);

  // Tirette, bascule et son ressort, sautoir
  const up = Y - 1;
  plate(ctx, "settingLever", [[[38, 6], [46, 4], [56, 4], [56, 12], [48, 14], [46, 30], [38, 34], [32, 28], [38, 20]]], up, up + 3, { owner: "lever" });
  plate(ctx, "yoke", [[[50, 40], [58, 44], [68, 22], [69, 6], [63, 5], [61, 19], [54, 28], [44, 33], [42, 42]]], up + 6, up + 9, { owner: "yoke" });
  plate(ctx, "yokeSpring", [[[46, 44], [46, 49], [62, 45], [73, 33], [76, 20], [72, 19], [69, 31], [60, 41]]], up, up + 3, { owner: "spring" });
  plate(ctx, "jumper", [[[18, 30], [24, 24], [36, 26], [42, 14], [46, 15], [44, 30], [34, 36], [28, 44], [20, 42]]], up + 8, up + 10, { owner: "jumper" });
  screw(ctx, "settingScrew", [39, 27], up + 19, 4.5);
  screw(ctx, "jumperScrew", [25, 37], up + 19, 4);
  disc(ctx, "yoke", [50, 39], 3, up + 9, up + 12, { owner: "yoke" });
}
