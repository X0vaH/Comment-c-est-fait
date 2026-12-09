// Corps humain, muscles squelettiques : planches à plat, une couche par planche (src/plan.mjs).
// Corps d'homme musclé aux proportions SCHÉMATIQUES (épaules larges, taille étroite) : aucune mesure n'est sourcée ni affichée.
export const CELL = [230, 600];
export const COLUMNS = 4;
export const PANELS = {
  front: { fr: "Face · muscles superficiels", en: "Front · superficial muscles" },
  back: { fr: "Dos · muscles superficiels", en: "Back · superficial muscles" },
  frontDeep: { fr: "Face · muscles profonds", en: "Front · deep muscles" },
  backDeep: { fr: "Dos · muscles profonds", en: "Back · deep muscles" },
};

// Silhouette : tronc et tête, puis un bras et une jambe de chaque côté (demi-contours côté +x, reflétés).
const flip = (p) => p.map(([x, y]) => [-x, y]);
const half = [[0, 0], [16, 3], [24, 20], [25, 40], [19, 58], [13, 68], [14, 84], [34, 92], [58, 98], [62, 112], [56, 128], [50, 150], [43, 185], [36, 222], [40, 255], [46, 282], [44, 296], [22, 302]];
const trunk = [...half, [0, 304], ...flip(half.slice(1)).reverse()];
const arm = [[56, 96], [72, 102], [80, 122], [82, 150], [83, 178], [86, 200], [93, 235], [98, 270], [104, 295], [106, 314], [100, 330], [93, 326], [90, 304], [86, 285], [78, 250], [70, 215], [64, 198], [60, 170], [56, 140], [50, 118]];
const leg = [[4, 276], [44, 272], [50, 310], [46, 350], [40, 385], [38, 412], [42, 440], [40, 480], [36, 520], [38, 542], [44, 552], [30, 558], [14, 558], [14, 545], [14, 520], [12, 480], [10, 450], [8, 425], [8, 400], [10, 360], [6, 320]];
export const SILHOUETTE = [arm, flip(arm), leg, flip(leg), trunk];

export const GEOMETRY = ["front", "back", "frontDeep", "backDeep"];

export const FIGURE = {
  title: "Corps humain · muscles pour l'entraînement",
  corner: "Muscles · planches schématiques, proportions non mesurées",
  whole: "le corps entier",
  label: "Planches schématiques des muscles squelettiques d'un homme adulte musclé : face et dos, muscles superficiels puis profonds, classés par groupe musculaire. Les proportions sont schématiques, non mesurées.",
};
