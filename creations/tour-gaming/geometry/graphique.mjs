// Carte graphique à 2 ventilateurs (231 x 126 x 50 mm, marchand), à l'horizontale dans PCI_E1, ventilateurs vers le bas.
import * as G from "../../../kit/lathe.mjs";
import * as A from "../../../kit/audit.mjs";
import { frame, lines, range } from "./outils.mjs";

export function build(ctx) {
  const { box, screws, put, S, Ln, P } = ctx;
  box("gpu", [-117, -34, 123], [-3, 29, 125], { tone: "mid", r: 0.5, steps: 2, bevel: 0.2 });
  box("gpu", [-112, -28, 125], [-3, 29, 126.6], { tone: "hi", r: 3, steps: 4, extra:
    screws([[-106, -22, 126.6], [-106, 23, 126.6], [-9, -22, 126.6], [-9, 23, 126.6], [-78, 0, 126.6], [-88, 10, 126.6]], 1) });
  box("gpu", [-37, 29, 119], [-23, 37, 126], { tone: "hi", r: 0.4, steps: 2, bevel: 0 }); // connecteur 8 broches
  box("gpuSink", [-112, -30, 112], [-5, 27, 123], { tone: "lo", r: 0.4, steps: 2, bevel: 0, extra: lines(ctx, range(-108, -9, 3.6).map((x) => [[x, 27, 112], [x, 27, 123]]), "mid") });
  box("gpuShroud", [-115, 27, 112], [-52, 29, 121], { tone: "mid", r: 0.6, steps: 2 });
  box("gpuShroud", [-12, 27, 112], [-3, 29, 121], { tone: "mid", r: 0.6, steps: 2 });
  box("gpuShroud", [-5, -30, 112], [-3, 27, 121], { tone: "mid", r: 0.4, steps: 2, bevel: 0 });
  // Rotors ronds (une couronne, des pales, un moyeu)
  for (const x of [-86, -33]) {
    const F = frame("z", [x, -2, 102]);
    put("gpuFans", [x, -2, 107], S(G.ringBand(0, 10, 22, 23.5, F, P), { tone: "mid" }) + Ln(G.circleOf(F, 5, 22, P) + G.circleOf(F, 5, 7, P), { tone: "lo" }) + Ln(G.spokesOf(F, 5, 7, 22, 9, P, { sweep: 0.55 }), { tone: "mid" }) + S(G.disc(2, 10, 7, F, P), { tone: "hi" }), [A.ring(F, 0, 10, 22, 23.5), A.disc(F, 2, 10, 7), A.disc(F, 4.5, 5.5, 22)], { owner: `gfan${x}` });
  }
  // Équerre vissée à la paroi arrière, avec les sorties vidéo
  box("gpuBracket", [-119, -34, 100], [-117, 30, 132], { tone: "hi", r: 0.3, steps: 2, bevel: 0.2, extra: screws([[-117, -26, 129]], 1.2) });
  for (const y of [-18, -4, 10]) box("gpuBracket", [-126, y, 114], [-122, y + 10, 119], { tone: "mid", r: 0.4, steps: 2, bevel: 0 });
}
