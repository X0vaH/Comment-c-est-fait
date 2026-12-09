// Face, muscles profonds (les superficiels sont retirés).
export function build(g) {
  const m = { mirror: true };
  const t = { mirror: true, kind: "mus2" };
  g.on("frontDeep");
  g.shape("scaleneAnt", [[14, 70], [18, 72], [16, 92], [10, 92]], m);
  g.shape("scaleneMed", [[18, 72], [23, 74], [25, 92], [18, 94]], t);
  g.shape("scalenePost", [[22, 76], [26, 80], [34, 94], [26, 94]], m);
  g.shape("subscapularis", [[40, 100], [52, 106], [56, 120], [50, 136], [42, 128], [38, 112]], t);
  g.shape("pecMinor", [[24, 134], [34, 126], [48, 112], [52, 116], [40, 138], [30, 148]], m);
  g.shape("serratus", [[40, 152], [48, 150], [47, 158], [50, 166], [46, 174], [48, 184], [42, 190], [36, 180], [37, 162]], t);
  g.shape("transversusAbdominis", [[1, 170], [24, 176], [30, 200], [28, 240], [18, 262], [1, 262]], m);
  g.shape("internalOblique", [[20, 190], [38, 190], [42, 220], [43, 248], [32, 260], [20, 268], [19, 230]], t);
  g.shape("coracobrachialis", [[58, 126], [64, 132], [66, 168], [64, 180], [60, 176], [58, 146]], m);
  g.shape("brachialis", [[63, 160], [74, 162], [80, 186], [76, 200], [68, 200], [64, 180]], t);
  g.shape("flexorDigitorumSuperficialis", [[66, 204], [76, 208], [82, 238], [86, 268], [82, 270], [74, 240]], m);
  g.shape("iliopsoas", [[14, 266], [28, 262], [24, 284], [20, 296], [15, 290]], t);
  g.shape("pectineus", [[8, 282], [17, 278], [22, 296], [10, 304]], m);
  g.shape("adductorBrevis", [[6, 296], [14, 298], [18, 320], [12, 328], [7, 314]], t);
  g.shape("adductorMagnus", [[6, 318], [16, 322], [18, 360], [14, 392], [9, 386], [7, 350]], m);
  g.shape("vastusIntermedius", [[26, 296], [38, 306], [36, 350], [32, 388], [24, 388], [22, 340]], t);
}
