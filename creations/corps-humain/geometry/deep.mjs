// Muscles profonds, cachés sous les muscles superficiels.
export function build(g) {
  const m = { mirror: true };
  const t = { mirror: true, kind: "mus2" };
  g.on("deep");
  g.shape("buccinator", [[11, 50], [20, 52], [18, 61], [10, 59]], m);
  g.shape("pterygoid", [[12, 40], [18, 42], [17, 50], [13, 48]], t);
  g.shape("scalenes", [[10, 70], [15, 72], [27, 100], [19, 100]], m);
  g.shape("levatorScapulae", [[8, 62], [11, 64], [35, 104], [30, 106]], t);
  g.shape("supraspinatus", [[24, 99], [46, 99], [54, 106], [28, 108]], m);
  g.shape("subscapularis", [[27, 112], [47, 110], [50, 126], [32, 138]], t);
  g.shape("pectoralisMinor", [[44, 102], [50, 106], [24, 150], [20, 134]], m);
  g.shape("intercostals", [[8, 120], [24, 126], [38, 142], [36, 152], [20, 136], [8, 130]], t);
  g.shape("diaphragm", [[-38, 180], [-24, 158], [0, 166], [24, 158], [38, 180], [20, 172], [0, 182], [-20, 172]]);
  g.shape("erectorSpinae", [[3, 186], [9, 190], [11, 225], [9, 260], [3, 262]], m);
  g.shape("transversusAbdominis", [[16, 188], [35, 190], [34, 220], [38, 244], [22, 254], [18, 220]], t);
  g.shape("quadratusLumborum", [[10, 194], [18, 198], [22, 240], [11, 240]], m);
  g.shape("psoasMajor", [[5, 196], [10, 200], [20, 250], [26, 296], [20, 296], [10, 248]], t);
  g.shape("iliacus", [[20, 242], [40, 250], [34, 272], [27, 288], [23, 266]], m);
  g.shape("pelvicFloor", [[-20, 280], [0, 276], [20, 280], [8, 296], [0, 298], [-8, 296]]);
  g.shape("coracobrachialis", [[48, 112], [52, 112], [66, 158], [61, 160]], m);
  g.shape("supinator", [[72, 195], [82, 200], [82, 220], [76, 214]], t);
  g.shape("pronatorTeres", [[66, 196], [72, 195], [84, 228], [80, 232]], m);
  g.shape("flexorDigitorum", [[68, 204], [76, 212], [90, 280], [83, 282]], t);
  g.shape("interossei", [[88, 292], [96, 296], [98, 322], [92, 320]], m);
  g.shape("piriformis", [[8, 256], [14, 254], [40, 278], [36, 283]], t);
  g.shape("gluteusMinimus", [[26, 250], [42, 258], [42, 276], [30, 272]], m);
  g.shape("obturator", [[8, 284], [22, 278], [36, 288], [14, 294]], t);
  g.shape("adductorBrevis", [[6, 296], [14, 294], [24, 332], [18, 334]], m);
  g.shape("vastusIntermedius", [[28, 300], [36, 305], [32, 390], [24, 390]], t);
  g.shape("popliteus", [[14, 410], [30, 406], [18, 432]], m);
  g.shape("tibialisPosterior", [[20, 432], [28, 434], [25, 500], [19, 505]], t);
  g.shape("plantarMuscles", [[16, 540], [28, 540], [34, 555], [18, 556]], m);
}
