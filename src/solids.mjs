// Formes réelles du dessin → primitives compactes pour la vue 3D (src/page/view3d.js).
const n = (v) => Math.round(v * 10) / 10;
const pts = (list) => list.map((p) => p.map(n));
const axis = (a) => a.map((v) => Math.round(v * 1000) / 1000); // arrondi : page plus légère
const frame = (F) => [F.o.map(n), axis(F.a), axis(F.u), axis(F.v)];

export function solidOf(s) {
  if (s.kind === "body") return ["r", frame(s.F), pts(s.poly)];
  if (s.kind === "prism") return ["p", frame(s.F), pts(s.poly), n(s.s0), n(s.s1)];
  if (s.kind === "box") return ["x", s.o.map(n), s.axes.map(axis), s.half.map(n)];
  if (s.kind === "ball") return ["s", s.o.map(n), n(s.r)];
  if (s.kind === "tube") return ["t", pts(s.points), s.radii.map(n)];
  return null;
}

// Couleur 3D par système d'un véhicule
export const CAR_COLORS = { body: "#c9cbd1", engine: "#7d8694", air: "#4f6f8f", exh: "#8a6a52", cool: "#3f8f9f", drive: "#6b6f8f", susp: "#c08a2e", brake: "#b8453a", wheel: "#3b3d42", elec: "#3f7d4a", cabin: "#8d7f9e" };
