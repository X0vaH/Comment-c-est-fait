// Deux schémas (femme en haut, homme en bas) et une coupe de la peau.
export function build(g) {
  const r = { kind: "repro" };
  const m = { kind: "repro", mirror: true };
  g.on("repro");
  g.oval("breast", 42, 60, 22, 22, { ...m, kind: "gut" });
  g.shape("uterus", [[-24, 136], [0, 128], [24, 136], [10, 172], [7, 190], [-7, 190], [-10, 172]], r);
  g.line("fallopianTubes", [[20, 138], [46, 128], [62, 138], [66, 152]], 5, m);
  g.oval("ovaries", 52, 158, 11, 8, { ...m, kind: "gland" });
  g.line("cervix", [[0, 190], [0, 204]], 14, { kind: "liver" });
  g.line("vagina", [[0, 206], [0, 244]], 12, { kind: "repro" });
  g.shape("vulva", [[-14, 250], [0, 244], [14, 250], [7, 268], [0, 272], [-7, 268]], { kind: "lung" });

  g.oval("bladder", 0, 340, 20, 16, { kind: "bile" });
  g.oval("seminalVesicles", 24, 358, 7, 14, { ...m, turn: 35, kind: "gland" });
  g.line("vasDeferens", [[10, 366], [42, 350], [54, 400], [38, 470]], 3.4, m);
  g.oval("prostate", 0, 368, 12, 10, { kind: "liver" });
  g.line("urethra", [[0, 356], [0, 478]], 3.4, { kind: "bile" });
  g.shape("penis", [[-9, 380], [9, 380], [9, 462], [11, 470], [0, 484], [-11, 470], [-9, 462]], { kind: "lung" });
  g.oval("testes", 28, 480, 13, 17, { ...m, kind: "gland" });
  g.line("epididymis", [[34, 465], [42, 480], [36, 496]], 6, m);

  g.on("skin");
  const band = (y0, y1) => [[-90, y0, 1], [-45, y0 + 4], [0, y0 - 3], [45, y0 + 4], [90, y0, 1], [90, y1, 1], [-90, y1, 1]];
  g.shape("epidermis", band(150, 185), { kind: "gut" });
  g.shape("dermis", [[-90, 185, 1], [90, 185, 1], [90, 300, 1], [-90, 300, 1]], { kind: "lung" });
  g.shape("hypodermis", [[-90, 300, 1], [90, 300, 1], [90, 390, 1], [-90, 390, 1]], { kind: "tendon" });
  g.line("hair", [[-34, 270], [-30, 190], [-18, 120], [-8, 96]], 4, { kind: "liver" });
  g.oval("hairFollicle", -34, 272, 9, 14, { kind: "liver" });
  g.shape("sebaceousGland", [[-26, 218], [-12, 214], [-8, 232], [-22, 238]], { kind: "bone" });
  g.line("sweatGland", [[38, 150], [34, 200], [44, 240], [32, 268], [52, 272], [44, 286], [30, 280]], 4, { kind: "vein" });
  g.line("skinReceptors", [[66, 380], [62, 280], [68, 200]], 3, { kind: "nerve" });
  g.oval("skinReceptors", 68, 196, 6, 9, { kind: "nerve" });
  g.line("nail", [[-40, 450], [0, 436], [40, 450]], 12, { kind: "cart" });
}
