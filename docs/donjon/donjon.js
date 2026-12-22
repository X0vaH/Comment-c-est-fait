// Règles du donjon, portées de https://github.com/X0vaH/donjon-console (C#). Aucun accès à la page.
// Une position est [colonne, ligne]. Une partie est un objet simple, gardé tel quel en JSON.
const COUNT = { blocks: 30, treasures: 10, traps: 10 };
const MONSTER_MIN = 5; // distance de départ entre le monstre et le héros
export const MOVES = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0], attendre: [0, 0] };

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const has = (list, p) => list.some((q) => same(q, p));
const inside = (d, [x, y]) => x >= 0 && y >= 0 && x < d.width && y < d.height;

// Tous les trésors sont-ils accessibles sans passer sur un piège ?
export function winnable(d) {
  const seen = new Set([String(d.hero)]);
  const queue = [d.hero];
  for (const [x, y] of queue) {
    for (const [dx, dy] of Object.values(MOVES)) {
      const p = [x + dx, y + dy];
      if (!inside(d, p) || seen.has(String(p)) || has(d.blocks, p) || has(d.traps, p)) continue;
      seen.add(String(p));
      queue.push(p);
    }
  }
  return d.treasures.every((t) => seen.has(String(t)));
}

// Contrairement à la version console, chaque élément a sa propre case et le donjon peut toujours être gagné.
export function newDungeon(rng = Math.random) {
  const between = (min, max) => min + Math.floor(rng() * (max - min)); // max exclu, comme Random.Next
  for (;;) {
    const width = between(20, 40);
    const height = between(10, 20);
    const hero = [Math.floor(width / 2), Math.floor(height / 2)];
    const free = [];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (!same([x, y], hero)) free.push([x, y]);
    const take = (n) => Array.from({ length: n }, () => free.splice(between(0, free.length), 1)[0]);
    const d = { width, height, hero, blocks: take(COUNT.blocks), treasures: take(COUNT.treasures), traps: take(COUNT.traps) };
    const far = free.filter(([x, y]) => Math.abs(x - hero[0]) + Math.abs(y - hero[1]) >= MONSTER_MIN);
    d.monster = far[between(0, far.length)];
    if (winnable(d)) return d;
  }
}

// Le monstre s'aligne d'abord en hauteur, puis en largeur. Un mur, un piège ou un trésor l'arrête.
function moveMonster({ monster: [x, y], blocks, traps, treasures }, [hx, hy]) {
  const next = y !== hy ? [x, y + Math.sign(hy - y)] : [x + Math.sign(hx - x), y];
  return [blocks, traps, treasures].some((list) => has(list, next)) ? [x, y] : next;
}

// Un tour. Retourne { dungeon, end } ; end : null, "victoire", "piège" ou "monstre".
export function step(d, move) {
  const [dx, dy] = MOVES[move];
  const target = [d.hero[0] + dx, d.hero[1] + dy];
  const hero = inside(d, target) && !has(d.blocks, target) ? target : d.hero;
  const next = { ...d, hero, treasures: d.treasures.filter((t) => !same(t, hero)) };
  if (!next.treasures.length) return { dungeon: next, end: "victoire" };
  if (has(d.traps, hero)) return { dungeon: next, end: "piège" };
  if (same(hero, d.monster)) return { dungeon: next, end: "monstre" };
  next.monster = moveMonster(d, d.hero); // il vise la case que le héros vient de quitter
  return { dungeon: next, end: same(hero, next.monster) ? "monstre" : null };
}

// Lignes du dessin : des suites { kind, text } ; deux caractères par case, comme dans la console.
const SIGNS = { wall: "██", treasure: "TT", trap: "XX", monster: "MM", hero: "HH", empty: "  " };
export function draw(d) {
  const kindOf = (p) => (has(d.blocks, p) ? "wall" : has(d.treasures, p) ? "treasure" : has(d.traps, p) ? "trap" : same(d.monster, p) ? "monster" : same(d.hero, p) ? "hero" : "empty");
  const line = (kinds) => {
    const runs = [];
    for (const kind of kinds) {
      if (runs.at(-1)?.kind === kind) runs.at(-1).text += SIGNS[kind];
      else runs.push({ kind, text: SIGNS[kind] });
    }
    return runs;
  };
  const border = line(Array(d.width + 2).fill("wall"));
  const rows = Array.from({ length: d.height }, (_, y) => line(["wall", ...Array.from({ length: d.width }, (_, x) => kindOf([x, y])), "wall"]));
  return [border, ...rows, border];
}

// Partie sauvegardée (localStorage) : null si elle est abîmée.
export function restore(d) {
  const ok = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) && inside(d, p);
  const valid = d && d.width >= 20 && d.width < 40 && d.height >= 10 && d.height < 20 && ok(d.hero) && ok(d.monster) && ["blocks", "treasures", "traps"].every((k) => Array.isArray(d[k]) && d[k].every(ok)) && d.treasures.length > 0;
  return valid ? d : null;
}
