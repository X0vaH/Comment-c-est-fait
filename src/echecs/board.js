// Échiquier : 64 boutons, jouable au clic et au clavier. Ne connaît que l'interface de la partie (game.js).
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAME = { k: "roi", q: "dame", r: "tour", b: "fou", n: "cavalier", p: "pion" };
const FILES = "abcdefgh";
const PROMOTIONS = ["q", "r", "b", "n"];

const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls ?? "", textContent: text ?? "" });

// onMove(from, to, promotion?) : true si le coup est joué (l'appelant redessine ensuite).
export function drawBoard(root, { onMove }) {
  const board = make("div", "ch-board");
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", "Échiquier");
  root.replaceChildren(board);
  let selected = null;
  let focusSq = null; // seule case dans l'ordre de tabulation ; les flèches déplacent le reste
  let last = null; // { game, flipped, interactive } du dernier dessin

  const promote = (from, to) => {
    const box = make("div", "ch-promo");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Promotion : choisis une pièce");
    const close = () => { box.remove(); draw(); board.querySelector(`[data-sq="${from}"]`)?.focus(); };
    for (const type of PROMOTIONS) {
      const b = make("button", "ch-promo-btn", `${GLYPH[type]} ${NAME[type][0].toUpperCase()}${NAME[type].slice(1)}`);
      b.type = "button";
      b.dataset.promo = type;
      b.addEventListener("click", () => { box.remove(); selected = null; onMove(from, to, type); });
      box.append(b);
    }
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    root.append(box);
    box.querySelector("button").focus();
  };

  function click(square) {
    root.querySelector(".ch-promo")?.remove();
    const { game } = last;
    const piece = game.pieceAt(square);
    if (selected && selected !== square && game.legalFrom(selected).includes(square)) {
      const from = selected;
      const mover = game.pieceAt(from);
      const rank = square[1];
      if (mover.type === "p" && (rank === "8" || rank === "1")) return promote(from, square);
      selected = null;
      return onMove(from, square);
    }
    focusSq = square;
    selected = piece && piece.color === game.color && square !== selected && game.legalFrom(square).length ? square : null;
    draw();
    board.querySelector(`[data-sq="${square}"]`)?.focus();
  }

  function draw() {
    const { game, flipped, interactive } = last;
    const targets = selected ? game.legalFrom(selected) : [];
    const mine = game.turn();
    const lastMove = game.lastMove();
    let kingInCheck = null;
    const squares = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const file = FILES[flipped ? 7 - f : f];
        const rank = flipped ? r + 1 : 8 - r;
        squares.push(`${file}${rank}`);
      }
    }
    if (!squares.includes(focusSq)) focusSq = squares[0];
    board.replaceChildren(...squares.map((square) => {
      const piece = game.pieceAt(square);
      const dark = (FILES.indexOf(square[0]) + Number(square[1])) % 2 === 0;
      const b = make("button", `ch-sq ${dark ? "dark" : "light"}`);
      b.type = "button";
      b.dataset.sq = square;
      b.setAttribute("aria-label", piece ? `${square}, ${NAME[piece.type]} ${piece.color === "w" ? "blanc" : "noir"}` : `${square}, vide`);
      if (piece) b.append(make("span", `ch-piece ${piece.color}`, GLYPH[piece.type]));
      if (square === selected) b.dataset.selected = "";
      if (targets.includes(square)) b.dataset.target = "";
      if (lastMove && (lastMove.from === square || lastMove.to === square)) b.dataset.last = "";
      if (piece && piece.type === "k" && piece.color === mine && game.inCheck()) { b.dataset.check = ""; kingInCheck = square; }
      b.tabIndex = square === focusSq ? 0 : -1;
      b.disabled = !interactive;
      b.addEventListener("click", () => click(square));
      return b;
    }));
  }

  // Flèches : déplacent le focus sur l'échiquier tel qu'il est dessiné.
  board.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const from = e.target.dataset?.sq;
    if (!step || !from) return;
    const cells = [...board.children];
    const i = cells.findIndex((c) => c.dataset.sq === from);
    const x = (i % 8) + step[0];
    const y = Math.floor(i / 8) + step[1];
    if (x < 0 || x > 7 || y < 0 || y > 7) return;
    e.preventDefault();
    cells[i].tabIndex = -1;
    const next = cells[y * 8 + x];
    next.tabIndex = 0;
    focusSq = next.dataset.sq;
    next.focus();
  });

  return {
    render(game, { flipped, interactive }) {
      last = { game, flipped, interactive };
      selected = null;
      root.querySelector(".ch-promo")?.remove();
      draw();
    },
  };
}
