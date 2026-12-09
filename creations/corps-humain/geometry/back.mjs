// Dos, muscles superficiels.
export function build(g) {
  const m = { mirror: true };
  const t = { mirror: true, kind: "mus2" };
  g.on("back");
  // Colonne : érecteurs (couverts en haut par les trapèzes et les grands dorsaux)
  g.shape("iliocostalis", [[12, 130], [18, 132], [20, 200], [19, 250], [13, 258], [12, 200]], t);
  g.shape("longissimus", [[7, 130], [12, 130], [13, 200], [13, 258], [7, 262], [7, 200]], m);
  // Épaule et trapèzes
  g.shape("deltMid", [[66, 100], [76, 103], [82, 118], [82, 140], [77, 148], [70, 140], [68, 118]], t);
  g.shape("trapeziusUpper", [[1, 62], [10, 66], [15, 82], [34, 92], [52, 96], [44, 106], [26, 102], [10, 98], [1, 92]], m);
  g.shape("trapeziusMid", [[1, 92], [12, 98], [30, 104], [48, 108], [44, 116], [26, 122], [1, 120]], t);
  g.shape("trapeziusLower", [[1, 120], [26, 122], [44, 116], [34, 138], [18, 168], [1, 198]], m);
  g.shape("infraspinatus", [[30, 122], [46, 120], [52, 132], [44, 142], [32, 138]], t);
  g.shape("deltPost", [[46, 106], [62, 100], [70, 108], [72, 126], [66, 140], [56, 130], [48, 120]], m);
  g.shape("latissimusDorsi", [[40, 150], [56, 142], [48, 160], [42, 190], [38, 226], [24, 246], [16, 240], [15, 206], [22, 176], [30, 158]], m);
  g.shape("teresMajor", [[34, 142], [52, 136], [58, 146], [56, 158], [44, 162], [36, 152]], t);
  // Bras et avant-bras
  g.shape("tricepsLong", [[58, 126], [66, 128], [72, 160], [74, 190], [68, 194], [62, 164]], t);
  g.shape("tricepsLateral", [[68, 132], [78, 134], [82, 160], [84, 190], [78, 196], [74, 170]], m);
  g.shape("anconeus", [[70, 198], [80, 200], [84, 212], [76, 216]], t);
  g.shape("extensorCarpiRadialisLongus", [[80, 198], [86, 204], [92, 236], [96, 262], [91, 264], [84, 236]], m);
  g.shape("extensorDigitorum", [[72, 208], [80, 212], [85, 240], [91, 274], [86, 276], [79, 246]], t);
  g.shape("extensorCarpiUlnaris", [[64, 208], [71, 212], [76, 242], [84, 282], [79, 282], [70, 248], [65, 226]], m);
  // Bassin et cuisse
  g.shape("gluteusMedius", [[18, 240], [40, 248], [48, 270], [40, 284], [24, 280], [16, 262]], t);
  g.shape("gluteusMaximus", [[1, 262], [20, 258], [42, 276], [47, 300], [40, 324], [22, 332], [4, 320], [1, 300]], m);
  g.shape("semitendinosus", [[14, 328], [26, 332], [26, 370], [19, 404], [14, 398], [14, 360]], t);
  g.shape("bicepsFemorisLong", [[28, 326], [42, 320], [44, 350], [38, 392], [32, 400], [28, 360]], m);
  // Mollet
  g.shape("gastrocMedial", [[9, 414], [21, 418], [24, 444], [22, 476], [15, 484], [10, 450]], m);
  g.shape("gastrocLateral", [[24, 418], [36, 416], [41, 444], [36, 474], [28, 480], [25, 450]], t);
}
