// Corps humain : planches à plat, une couche par planche (src/plan.mjs). Dessin schématique, pas à l'échelle exacte.
export const CELL = [220, 630];
export const COLUMNS = 5;
export const PANELS = {
  front: { fr: "Muscles de face", en: "Muscles, front", place: { depth: 20 } },
  back: { fr: "Muscles de dos", en: "Muscles, back", place: { depth: -20 } },
  deep: { fr: "Muscles profonds", en: "Deep muscles", place: { depth: 7 } },
  bones: { fr: "Squelette", en: "Skeleton", place: { depth: -3 } },
  organs: { fr: "Organes", en: "Organs", place: { depth: 5 } },
  blood: { fr: "Cœur et vaisseaux", en: "Heart and vessels", place: { depth: 2 } },
  nerves: { fr: "Système nerveux", en: "Nervous system", place: { depth: -9 } },
  glands: { fr: "Glandes, lymphe et sens", en: "Glands, lymph and senses", place: { depth: 6 } },
  repro: { fr: "Reproduction (femme, homme)", en: "Reproduction (female, male)", silhouette: false, place: { side: 190 } },
  skin: { fr: "Peau (en coupe)", en: "Skin (cross-section)", silhouette: false, place: { side: -210 } },
};

// Silhouette : tronc et tête, puis un bras et une jambe de chaque côté.
const trunk = [[0, 0], [20, 6], [27, 32], [22, 58], [13, 70], [14, 86], [40, 94], [62, 106], [52, 128], [40, 150], [36, 215], [46, 262], [44, 292], [0, 300], [-44, 292], [-46, 262], [-36, 215], [-40, 150], [-52, 128], [-62, 106], [-40, 94], [-14, 86], [-13, 70], [-22, 58], [-27, 32], [-20, 6]];
const arm = [[48, 98], [66, 108], [72, 140], [82, 195], [90, 240], [95, 282], [103, 305], [101, 325], [94, 330], [88, 308], [82, 286], [72, 245], [65, 205], [54, 160], [44, 125]];
const leg = [[3, 275], [46, 270], [48, 320], [40, 385], [38, 415], [41, 450], [32, 515], [32, 540], [40, 556], [14, 558], [12, 535], [12, 515], [9, 455], [11, 415], [8, 385], [3, 310]];
const flip = (p) => p.map(([x, y]) => [-x, y]);
export const SILHOUETTE = [arm, flip(arm), leg, flip(leg), trunk];

export const GEOMETRY = ["muscles", "deep", "bones", "organs", "blood", "nerves", "glands", "repro"];

export const FIGURE = {
  title: "Corps humain · anatomie",
  corner: "Corps humain · planches schématiques",
  whole: "le corps entier",
  label: "Planches schématiques du corps humain : muscles de face, de dos et profonds, squelette, organes, cœur et vaisseaux, système nerveux, glandes et lymphe, organes reproducteurs et peau en coupe.",
};

// Couleurs de la vue 3D, les mêmes que les planches (src/page/body.css)
export const COLORS = {"mus":"#c4574d","mus2":"#a8433f","tendon":"#e8ddc8","bone":"#eadfc4","cart":"#a9cfd0","lung":"#e39aa6","gut":"#e8a96f","liver":"#8d4a38","bile":"#6e9a4b","kidney":"#a75a63","brain":"#d9a6b8","gland":"#b58bd0","lymph":"#7fb98a","repro":"#d98b9f","art":"#d03b3b","vein":"#3f6fc9","nerve":"#d9a514"};
