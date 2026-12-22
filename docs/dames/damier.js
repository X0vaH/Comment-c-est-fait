// Règles du jeu de dames 10×10, portées de https://github.com/X0vaH/jeu-de-dames (Java). Aucun accès à la page.
// Cases numérotées de 1 à 50 (notation Manoury). Couleurs : "b" (blancs, en bas, commencent) et "n" (noirs).
// Comme dans l'application : la prise n'est pas obligatoire, et une rafle va jusqu'au bout.
const DIAGONALS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
export const OTHER = { b: "n", n: "b" };

export const coords = (n) => { const row = Math.floor((n - 1) / 5); return [row, ((n - 1) % 5) * 2 + (row % 2 ? 0 : 1)]; };
export const numberAt = (row, col) => (row < 0 || row > 9 || col < 0 || col > 9 || (row + col) % 2 === 0 ? null : row * 5 + (col >> 1) + 1);

export function startPosition() {
  const board = {};
  for (let n = 1; n <= 20; n++) board[n] = { color: "n", king: false };
  for (let n = 31; n <= 50; n++) board[n] = { color: "b", king: false };
  return board;
}

// Cases d'une diagonale, de la plus proche à la plus loin.
function ray(n, [dr, dc]) {
  const [row, col] = coords(n);
  const list = [];
  for (let i = 1; numberAt(row + i * dr, col + i * dc); i++) list.push(numberAt(row + i * dr, col + i * dc));
  return list;
}

function simpleMoves(board, n) {
  const { color, king } = board[n];
  const forward = color === "b" ? -1 : 1;
  return DIAGONALS.filter(([dr]) => king || dr === forward).flatMap((dir) => {
    const line = ray(n, dir).slice(0, king ? 9 : 1);
    const blocked = line.findIndex((m) => board[m]);
    return blocked < 0 ? line : line.slice(0, blocked);
  });
}

// Toutes les rafles complètes depuis n : [{ to, taken }]. Une pièce prise quitte le damier tout de suite.
function captures(board, n) {
  const piece = board[n];
  const found = [];
  const explore = (position, from, taken) => {
    let more = false;
    for (const dir of DIAGONALS) {
      const line = ray(from, dir);
      const hit = piece.king ? line.findIndex((m) => position[m]) : 0;
      const enemy = line[hit];
      if (!enemy || position[enemy]?.color !== OTHER[piece.color]) continue;
      const beyond = line.slice(hit + 1);
      const wall = beyond.findIndex((m) => position[m]);
      const landings = (wall < 0 ? beyond : beyond.slice(0, wall)).slice(0, piece.king ? 9 : 1);
      if (!landings.length) continue;
      more = true;
      const { [enemy]: _, ...rest } = position;
      for (const to of landings) explore(rest, to, [...taken, enemy]);
    }
    if (!more && taken.length) found.push({ to: from, taken });
  };
  const { [n]: _, ...without } = board; // la pièce a quitté sa case de départ
  explore(without, n, []);
  return found;
}

// saved : résultat de toJSON(). start : { board, turn }, pour les tests.
export function createGame({ moves = [], start = null } = {}) {
  let board = start ? structuredClone(start.board) : startPosition();
  let turn = start?.turn ?? "b";
  const past = []; // { board, turn, from, to } avant chaque coup

  // Une destination par case ; si plusieurs rafles y mènent, celle qui prend le plus de pièces.
  const destinations = (n) => {
    if (board[n]?.color !== turn) return [];
    const best = new Map(simpleMoves(board, n).map((to) => [to, { to, taken: [] }]));
    for (const c of captures(board, n)) if (c.taken.length > (best.get(c.to)?.taken.length ?? 0)) best.set(c.to, c);
    return [...best.values()];
  };
  const game = {
    turn: () => turn,
    piece: (n) => board[n] ?? null,
    count: (color) => Object.values(board).filter((p) => p.color === color).length,
    destinations,
    lastMove: () => past.at(-1) ?? null,
    move(from, to) {
      const choice = destinations(from).find((d) => d.to === to);
      if (!choice) return false;
      past.push({ board, turn, from, to });
      const { [from]: piece, ...rest } = board;
      for (const n of choice.taken) delete rest[n];
      const [row] = coords(to);
      rest[to] = { ...piece, king: piece.king || row === (piece.color === "b" ? 0 : 9) };
      board = rest;
      turn = OTHER[turn];
      return true;
    },
    // Rend aussi les dames prises (la version Java les rendait en simples pions).
    undo() {
      const before = past.pop();
      if (!before) return false;
      ({ board, turn } = before);
      return true;
    },
    // Celui qui ne peut plus jouer perd.
    winner: () => (Object.keys(board).some((n) => destinations(Number(n)).length) ? null : OTHER[turn]),
    toJSON: () => ({ moves: past.map(({ from, to }) => [from, to]) }),
  };
  for (const [from, to] of moves) if (!game.move(from, to)) throw new Error("Partie invalide.");
  return game;
}
