export function build(g) {
  const n = { kind: "nerve" };
  const m = { kind: "nerve", mirror: true };
  g.on("nerves");
  g.shape("cerebrum", [[-22, 24], [-12, 8], [0, 5], [12, 8], [22, 24], [18, 36], [0, 33], [-18, 36]], { kind: "brain" });
  g.oval("cerebellum", 0, 44, 15, 7, { kind: "gland" });
  g.line("brainstem", [[0, 36], [0, 62]], 6, { kind: "lung" });
  g.line("spinalCord", [[0, 62], [0, 225]], 5, n);
  g.line("caudaEquina", [[0, 225], [6, 272]], 1.4, m);
  g.line("cranialNerves", [[3, 46], [14, 42], [20, 55]], 1.4, m);
  g.line("vagusNerve", [[5, 56], [10, 90], [8, 150], [14, 200], [8, 240]], 1.6, m);
  g.line("phrenicNerve", [[3, 80], [18, 110], [16, 170]], 1.4, m);
  g.line("brachialPlexus", [[2, 90], [30, 102], [52, 120]], 3.4, m);
  g.line("axillaryNerve", [[40, 108], [58, 118], [64, 134]], 1.6, m);
  g.line("medianNerve", [[52, 120], [68, 195], [84, 250], [93, 295], [97, 312]], 1.8, m);
  g.line("ulnarNerve", [[50, 124], [62, 195], [72, 245], [85, 290], [90, 316]], 1.8, m);
  g.line("radialNerve", [[52, 120], [58, 160], [78, 192], [92, 262], [98, 292]], 1.8, m);
  for (const y of [120, 134, 148, 162, 176]) g.line("intercostalNerves", [[3, y], [22, y + 3], [36, y + 14]], 1.2, m);
  g.line("sympatheticChain", [[7, 90], [7, 250]], 1.2, m);
  g.line("lumbarPlexus", [[3, 200], [14, 232], [26, 262]], 2.6, m);
  g.line("femoralNerve", [[26, 262], [30, 310], [26, 380], [18, 450], [20, 520]], 1.8, m);
  g.line("sacralPlexus", [[3, 255], [16, 276]], 3, m);
  g.line("sciaticNerve", [[16, 276], [20, 330], [22, 395]], 3.4, m);
  g.line("tibialNerve", [[22, 395], [17, 450], [17, 525], [24, 552]], 2.2, m);
  g.line("fibularNerve", [[22, 395], [36, 428], [33, 480], [28, 540]], 1.8, m);
}
