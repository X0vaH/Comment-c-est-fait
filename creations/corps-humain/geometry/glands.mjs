export function build(g) {
  const e = { kind: "gland" };
  const l = { kind: "lymph" };
  g.on("glands");
  g.oval("hypothalamus", 0, 27, 6, 4, e);
  g.oval("pituitary", 0, 35, 3.5, 3.5, e);
  g.oval("pineal", 0, 18, 3, 4, e);
  for (const x of [-10, 10]) {
    g.oval("eyes", x, 37, 6, 4.5, { kind: "cart" });
    g.oval("ears", x * 2.65, 42, 3.5, 7.5, { kind: "gut" });
  }
  g.oval("olfactory", 0, 46, 3.5, 5, { kind: "nerve" });
  g.oval("tasteBuds", 0, 58, 7, 4, { kind: "repro" });
  g.shape("tonsils", [[-8, 62], [-4, 66], [-8, 70], [-11, 66]], l);
  g.shape("tonsils", [[8, 62], [4, 66], [8, 70], [11, 66]], l);
  g.shape("thyroid", [[-10, 78], [-3, 84], [3, 84], [10, 78], [9, 92], [0, 88], [-9, 92]], e);
  for (const x of [-7, 7]) for (const y of [82, 88]) g.oval("parathyroid", x, y, 1.8, 1.8, { kind: "bile" });
  g.shape("thymus", [[-9, 104], [0, 100], [9, 104], [7, 126], [0, 122], [-7, 126]], l);
  g.line("thoracicDuct", [[4, 225], [5, 150], [8, 108], [18, 100]], 2.4, l);
  for (const [x, y] of [[14, 70], [40, 118], [46, 128], [8, 238], [18, 276], [24, 286], [22, 404]]) g.oval("lymphNodes", x, y, 3.4, 4.5, { ...l, mirror: true });
  g.line("lymphVessels", [[22, 540], [16, 470], [22, 404], [20, 330], [24, 286], [18, 276], [4, 230]], 1.2, { ...l, mirror: true });
  g.line("lymphVessels", [[92, 295], [72, 200], [46, 128], [40, 118], [18, 100]], 1.2, { ...l, mirror: true });
  g.shape("spleen", [[24, 186], [34, 192], [32, 212], [22, 204]], l);
  g.shape("adrenals", [[-25, 200], [-19, 192], [-13, 201]], e);
  g.shape("adrenals", [[25, 196], [19, 188], [13, 197]], e);
  g.shape("pancreaticIslets", [[-8, 216], [10, 220], [26, 212], [22, 224], [2, 228]], e);
  for (const x of [-13, 13]) g.oval("boneMarrow", x * 2.4, 340, 3.4, 30, { turn: x > 0 ? 7 : -7, kind: "liver" });
}
