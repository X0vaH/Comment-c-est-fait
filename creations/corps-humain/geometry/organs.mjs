// Organes vus de face : le foie est à droite de la personne, donc à gauche de l'image (x négatif).
export function build(g) {
  g.on("organs");
  g.shape("brain", [[-21, 20], [-8, 7], [8, 7], [21, 20], [20, 34], [0, 30], [-20, 34]], { kind: "brain" });
  g.line("nasalCavity", [[0, 34], [0, 46]], 7, { kind: "lung" });
  g.oval("tongue", 0, 57, 8, 5, { kind: "repro" });
  for (const x of [-15, 15]) g.oval("salivaryGlands", x, 56, 4, 6, { kind: "gland" });
  g.line("pharynx", [[0, 50], [0, 68]], 7, { kind: "gut" });
  g.oval("larynx", 0, 76, 6, 8, { kind: "cart" });
  g.line("trachea", [[0, 84], [0, 118]], 6, { kind: "cart" });
  g.line("bronchi", [[-18, 134], [0, 117], [18, 134]], 4, { kind: "cart" });
  g.shape("lungRight", [[-8, 100], [-22, 104], [-36, 130], [-38, 168], [-20, 162], [-7, 170], [-6, 135]], { kind: "lung" });
  g.shape("lungLeft", [[8, 100], [22, 104], [36, 130], [38, 170], [24, 166], [24, 148], [8, 134]], { kind: "lung" });
  g.line("esophagus", [[2, 68], [3, 150], [10, 188]], 3.4, { kind: "gut" });
  g.shape("heart", [[-6, 134], [6, 130], [18, 142], [20, 158], [12, 164], [-4, 152]], { kind: "art" });
  g.line("diaphragm", [[-38, 176], [-22, 168], [0, 174], [22, 168], [38, 176]], 3.4, { kind: "gut" });
  g.shape("kidneys", [[-28, 204], [-19, 200], [-15, 214], [-20, 230], [-29, 226]], { kind: "kidney" });
  g.shape("kidneys", [[28, 198], [19, 194], [15, 208], [20, 224], [29, 220]], { kind: "kidney" });
  g.shape("liver", [[-36, 178], [-16, 173], [14, 182], [4, 196], [-16, 206], [-34, 210]], { kind: "liver" });
  g.oval("gallbladder", -15, 208, 4.5, 8, { turn: 30, kind: "bile" });
  g.shape("spleen", [[30, 184], [37, 190], [35, 206], [28, 202]], { kind: "liver" });
  g.shape("stomach", [[8, 188], [20, 180], [31, 192], [26, 212], [8, 220], [-2, 214], [10, 206]], { kind: "gut" });
  g.shape("pancreas", [[-8, 216], [10, 220], [28, 212], [24, 224], [4, 228], [-6, 226]], { kind: "tendon" });
  g.line("largeIntestine", [[-28, 272], [-31, 240], [-26, 232], [0, 234], [26, 230], [31, 244], [28, 270], [12, 276]], 9, { kind: "gut" });
  g.line("smallIntestine", [[-2, 224], [-16, 242], [14, 244], [-18, 254], [18, 256], [-14, 264], [10, 268], [-22, 270]], 6, { kind: "lung" });
  g.line("appendix", [[-28, 274], [-24, 283], [-20, 284]], 3, { kind: "lymph" });
  g.line("rectum", [[12, 276], [2, 282], [0, 298]], 7, { kind: "liver" });
  g.line("ureters", [[18, 214], [10, 250], [6, 276]], 2, { kind: "bile", mirror: true });
  g.oval("bladder", 0, 282, 11, 9, { kind: "bile" });
}
