// « Objets démontables » : petits objets isométriques en couches (.lay), qui s'écartent au survol (os.css).
const iso = (x, y, z) => [32 + (x - y) * 0.866, 40 + (x + y) * 0.5 - z];
const pts = (list) => list.map((p) => iso(...p).map((v) => v.toFixed(1)).join(",")).join(" ");
const face = (list, f, x = "") => `<polygon points="${pts(list)}" fill="${f}" ${x}/>`;
// Boîte centrée en (x, y), posée à z ; couleurs : dessus, gauche, droite
const box = (x, y, z, w, d, h, [t, l, r]) => {
  const a = x - w / 2, b = x + w / 2, c = y - d / 2, e = y + d / 2, u = z + h;
  return face([[a, e, z], [b, e, z], [b, e, u], [a, e, u]], l) + face([[b, c, z], [b, e, z], [b, e, u], [b, c, u]], r) + face([[a, c, u], [b, c, u], [b, e, u], [a, e, u]], t);
};
const cyl = (x, y, z, r, h, [t, l]) => {
  const [cx, cy] = iso(x, y, z), rx = +(r * 1.225).toFixed(1), ry = +(r * Math.SQRT1_2).toFixed(1), n = (v) => v.toFixed(1);
  return `<path d="M${n(cx - rx)} ${n(cy - h)}v${h}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-h}z" fill="${l}"/><ellipse cx="${n(cx)}" cy="${n(cy - h)}" rx="${rx}" ry="${ry}" fill="${t}"/>`;
};
const lay = (...parts) => parts.map((s, i) => `<g class="lay" style="--k:${i}">${s}</g>`).join("");
const flat = (list, z, f) => face(list.map(([x, y]) => [x, y, z]), f);
const ring = (R1, R2, n) => Array.from({ length: n * 4 }, (_, i) => { const s = (Math.PI * 2) / n, a = Math.floor(i / 4) * s + [-0.32, -0.19, 0.19, 0.32][i % 4] * s, r = i % 4 === 0 || i % 4 === 3 ? R2 : R1; return [Math.cos(a) * r, Math.sin(a) * r]; });
const solid = (list, z, h, t, s) => Array.from({ length: h }, (_, i) => face(list.map(([x, y]) => [x, y, z + i]), s, 'stroke="none"')).join("") + flat(list, z, "none") + flat(list, z + h, t);
const sq = (x, y, w, d) => [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]];
const BLU = ["#8fb8ff", "#3f6fe0", "#2a4fb4"], ORA = ["#ffc08a", "#f07b35", "#c4551a"], GRY = ["#f4f6fa", "#c3cbda", "#9aa5ba"], RED = ["#ff9d92", "#e0473c", "#ad2c28"], GRN = ["#a5e6c0", "#3fa877", "#287a54"], YEL = ["#ffe694", "#f0b92f", "#c08a14"], INK = ["#5a6480", "#343c55", "#22283c"];
export default {
  bienvenue: lay(box(0, 0, -6, 34, 30, 4, GRY), box(0, 6, 0, 26, 10, 2, INK), box(0, -9, 0, 32, 4, 25, BLU) + face([[-13, -7, 4], [13, -7, 4], [13, -7, 22], [-13, -7, 22]], "#fff4d8") + face([[-13, -7, 4], [13, -7, 4], [13, -7, 9], [4, -7, 13], [-5, -7, 9], [-13, -7, 12]], "#f07b35")),
  projets: lay(box(0, 0, -8, 34, 24, 10, ORA), box(0, 0, 3, 34, 24, 3, GRY), box(0, 0, 7, 34, 24, 7, YEL) + face([[-4, 12, 7], [4, 12, 7], [4, 12, 12], [-4, 12, 12]], "#fff"), box(-6, 0, 15, 3, 3, 6, INK) + box(6, 0, 15, 3, 3, 6, INK) + box(0, 0, 20, 15, 3, 3, INK)),
  cv: lay(box(0, 0, -6, 30, 38, 2, BLU), box(0, 0, 0, 30, 38, 2, GRY), box(0, 0, 6, 30, 38, 2, ["#fff", "#c3cbda", "#9aa5ba"]) + flat(sq(-6, -10, 11, 11), 8, "#f07b35") + [2, 7, 12].map((y) => flat(sq(0, y, 22, 1.5), 8, "#6f86c0")).join("") + flat(sq(7, -13, 8, 1.5), 8, "#6f86c0") + flat(sq(7, -8, 8, 1.5), 8, "#6f86c0")),
  contact: lay(box(0, 0, -4, 38, 28, 3, RED), box(0, 0, 1, 34, 24, 1, ["#fff", "#c3cbda", "#9aa5ba"]) + flat(sq(0, -3, 24, 1.5), 2, "#6f86c0") + flat(sq(0, 3, 24, 1.5), 2, "#6f86c0"), box(0, 0, 5, 38, 28, 2, GRY) + face([[-19, 14, 7], [0, -3, 7], [19, 14, 7]], "#dfe5f0") + face([[-19, -14, 7], [19, -14, 7], [0, 5, 7]], "#fff"), cyl(0, 3, 9, 4, 2, RED)),
  creations: lay(box(0, 0, -10, 32, 32, 6, BLU), box(0, 0, -2, 32, 32, 6, GRY) + flat(sq(0, 0, 22, 22), 4, "#dfe5f0"), solid(ring(12, 9, 8), 5, 4, "#ffc08a", "#c4551a"), cyl(0, 0, 10, 4, 7, YEL)),
  site: lay(cyl(0, 0, -11, 12, 3, INK), cyl(0, 0, -7, 3, 6, GRY), `<path d="M14 36a18 18 0 0 0 36 0z" fill="#3f6fe0"/><ellipse cx="32" cy="36" rx="18" ry="8" fill="#ffc08a"/><ellipse cx="32" cy="36" rx="8" ry="3.5" fill="#e0473c"/>`, `<path d="M14 34a18 18 0 0 1 36 0q-18 9-36 0z" fill="#8fb8ff"/><path d="M20 23q8-7 14-2l-2 8-8 3zM39 26l8 1 2 9-7 1z" fill="#3fa877"/>`),
  echecs: lay(box(0, 0, -10, 34, 34, 5, INK) + [[-8.5, -8.5], [8.5, 8.5]].map(([x, y]) => flat(sq(x, y, 17, 17), -5, "#f4f6fa")).join(""), cyl(0, 0, -4, 9, 4, ORA), `<path d="M26 37l3-16h6l3 16q-6 4-12 0z" fill="#f07b35"/><ellipse cx="32" cy="21" rx="6" ry="2.8" fill="#ffc08a"/>`, `<circle cx="32" cy="13" r="7" fill="#ffc08a"/>`),
  dames: lay(box(0, 0, -10, 36, 36, 5, YEL) + [[-9, -9], [9, 9]].map(([x, y]) => flat(sq(x, y, 18, 18), -5, "#c4551a")).join(""), cyl(0, 0, -4, 11, 5, INK), cyl(0, 0, 3, 11, 5, RED), cyl(0, 0, 10, 11, 5, GRY)),
  donjon: lay(box(0, 0, -12, 34, 34, 4, GRN), box(0, 0, -7, 24, 24, 19, GRY) + face([[-5, 12, -7], [5, 12, -7], [5, 12, 3], [0, 12, 7], [-5, 12, 3]], "#22283c") + face([[12, -3, 1], [12, 3, 1], [12, 3, 8], [12, -3, 8]], "#ffe694"), box(0, 0, 13, 28, 28, 3, GRY) + [[-11, -11], [11, -11], [-11, 11], [11, 11]].map(([x, y]) => box(x, y, 16, 6, 6, 5, GRY)).join(""), box(0, 0, 18, 1.5, 1.5, 13, INK) + face([[0, 0, 31], [0, 0, 23], [9, 0, 27]], "#e0473c")),
  nouveau: lay(box(0, 0, -8, 34, 34, 3, GRY), box(0, 0, -3, 34, 34, 3, BLU), solid([[-4, -12], [4, -12], [4, -4], [12, -4], [12, 4], [4, 4], [4, 12], [-4, 12], [-4, 4], [-12, 4], [-12, -4], [-4, -4]], 3, 6, "#ffc08a", "#c4551a")),
  fond: lay(box(0, 0, -8, 38, 30, 3, INK), box(0, 0, -3, 34, 26, 2, BLU), solid([[-17, 13], [-17, 2], [-8, -3], [0, 4], [9, -1], [17, 5], [17, 13]], 1, 3, "#a5e6c0", "#287a54"), cyl(7, -6, 6, 5, 2, YEL)),
  parametres: lay(cyl(0, 0, -10, 15, 4, INK), solid(ring(19, 14.5, 8), -4, 6, "#f4f6fa", "#9aa5ba"), cyl(0, 0, 4, 9, 4, BLU), cyl(0, 0, 10, 4, 5, ORA)),
};
