// Dos, muscles profonds (les superficiels sont retirés).
export function build(g) {
  const m = { mirror: true };
  const t = { mirror: true, kind: "mus2" };
  g.on("backDeep");
  g.shape("spleniusCapitis", [[4, 84], [10, 72], [20, 52], [24, 56], [22, 74], [14, 92], [4, 96]], m);
  g.shape("levatorScapulae", [[12, 70], [18, 72], [34, 104], [28, 108], [16, 90]], t);
  g.shape("rhomboidMinor", [[3, 96], [22, 100], [26, 112], [3, 114]], m);
  g.shape("rhomboidMajor", [[3, 114], [26, 112], [32, 136], [26, 148], [3, 140]], t);
  g.shape("supraspinatus", [[20, 104], [44, 100], [52, 106], [44, 114], [24, 114]], m);
  g.shape("infraspinatus", [[30, 118], [48, 116], [54, 132], [44, 144], [30, 138]], t);
  g.shape("teresMinor", [[46, 134], [58, 132], [60, 138], [50, 146]], m);
  g.shape("tricepsMedial", [[62, 160], [70, 162], [72, 186], [68, 194], [63, 186]], t);
  g.shape("quadratusLumborum", [[14, 212], [26, 214], [26, 246], [16, 254]], m);
  g.shape("iliocostalis", [[12, 130], [18, 132], [20, 200], [19, 250], [13, 258], [12, 200]], t);
  g.shape("longissimus", [[7, 130], [12, 130], [13, 200], [13, 258], [7, 262], [7, 200]], m);
  g.shape("spinalis", [[2, 70], [5, 70], [7, 130], [7, 260], [2, 262]], t);
  g.shape("multifidus", [[1, 214], [6, 210], [8, 250], [6, 268], [1, 270]], m);
  g.shape("gluteusMinimus", [[22, 252], [40, 258], [44, 276], [30, 280], [20, 268]], t);
  g.shape("gluteusMedius", [[18, 240], [40, 248], [48, 270], [40, 284], [24, 280], [16, 262]], m);
  g.shape("piriformis", [[3, 284], [22, 286], [36, 296], [34, 304], [20, 300], [3, 298]], t);
  g.shape("adductorMagnus", [[5, 330], [13, 330], [13, 372], [10, 394], [6, 376]], m);
  g.shape("semimembranosus", [[14, 336], [24, 334], [24, 372], [18, 400], [13, 392]], t);
  g.shape("bicepsFemorisShort", [[28, 336], [36, 336], [38, 370], [34, 396], [28, 392]], m);
  g.shape("soleus", [[11, 450], [38, 446], [40, 476], [34, 510], [28, 520], [18, 520], [13, 490]], t);
}
