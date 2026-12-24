// Échiquier : 64 boutons, jouable au clic, au glisser et au clavier. Ne connaît que l'interface de la partie (game.js).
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
  let last = null; // { game, flipped, interactive, coords, hint } du dernier dessin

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

  const movable = (square) => {
    const piece = last.game.pieceAt(square);
    return last.interactive && piece?.color === last.game.color && last.game.legalFrom(square).length > 0;
  };
  function play(from, to) {
    if (last.game.pieceAt(from).type === "p" && (to[1] === "8" || to[1] === "1")) return promote(from, to);
    selected = null;
    return onMove(from, to);
  }

  function click(square) {
    root.querySelector(".ch-promo")?.remove();
    const { game } = last;
    if (selected && selected !== square && game.legalFrom(selected).includes(square)) return play(selected, square);
    focusSq = square;
    selected = square !== selected && movable(square) ? square : null;
    draw();
    board.querySelector(`[data-sq="${square}"]`)?.focus();
  }

  // Glisser une pièce. Le dessin ne change pas pendant le geste : au toucher, retirer la case de départ couperait les évènements.
  const cellAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest(".ch-sq")?.dataset.sq;
  board.addEventListener("pointerdown", (down) => {
    const cell = down.target.closest(".ch-sq");
    if (down.button !== 0 || !cell || !movable(cell.dataset.sq)) return;
    const from = cell.dataset.sq;
    const piece = cell.querySelector(".ch-piece");
    const targets = last.game.legalFrom(from);
    let dragging = false;
    const move = (e) => {
      const dx = e.clientX - down.clientX;
      const dy = e.clientY - down.clientY;
      if (!dragging && Math.hypot(dx, dy) < 6) return;
      if (!dragging) {
        dragging = true;
        selected = null;
        for (const c of board.children) {
          delete c.dataset.selected;
          c.toggleAttribute("data-target", targets.includes(c.dataset.sq));
        }
        cell.dataset.dragging = "";
      }
      piece.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const stop = (e) => {
      for (const [type, fn] of [["pointermove", move], ["pointerup", stop], ["pointercancel", stop]]) removeEventListener(type, fn);
      if (!dragging || !cell.isConnected) return;
      const to = e.type === "pointerup" ? cellAt(e) : null;
      focusSq = from;
      // Relâché sur la case de départ : le clic qui suit ne doit pas la sélectionner.
      if (to === from) cell.addEventListener("click", (c) => c.stopImmediatePropagation(), { capture: true, once: true });
      if (to && targets.includes(to)) play(from, to);
      else setTimeout(draw);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
  });

  // Flèches des coups conseillés, au-dessus des cases : le premier bien visible, les autres plus pâles.
  function drawHints() {
    root.querySelector(".ch-arrow")?.remove();
    const hints = [last.hint ?? []].flat();
    if (!hints.length) return;
    const centre = (square) => {
      const x = FILES.indexOf(square[0]);
      const y = 8 - Number(square[1]);
      return last.flipped ? [7.5 - x, 7.5 - y] : [x + 0.5, y + 0.5];
    };
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 8 8");
    svg.setAttribute("class", "ch-arrow");
    svg.setAttribute("aria-hidden", "true");
    for (const [i, { from, to }] of hints.entries()) {
      const [x1, y1] = centre(from);
      const [x2, y2] = centre(to);
      const angle = Math.round((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
      const tip = Math.round((Math.hypot(x2 - x1, y2 - y1) - 0.15) * 100) / 100;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M.3-.08H${tip - 0.35}V-.24L${tip} 0L${tip - 0.35} .24V.08H.3z`);
      path.setAttribute("transform", `translate(${x1} ${y1}) rotate(${angle})`);
      if (i) path.setAttribute("class", "also");
      svg.prepend(path);
    }
    root.append(svg);
  }

  function draw() {
    const { game, flipped, interactive, coords } = last;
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
    board.replaceChildren(...squares.map((square, i) => {
      const piece = game.pieceAt(square);
      const dark = (FILES.indexOf(square[0]) + Number(square[1])) % 2 === 0;
      const b = make("button", `ch-sq ${dark ? "dark" : "light"}`);
      b.type = "button";
      b.dataset.sq = square;
      b.setAttribute("aria-label", piece ? `${square}, ${NAME[piece.type]} ${piece.color === "w" ? "blanc" : "noir"}` : `${square}, vide`);
      if (piece) b.append(make("span", `ch-piece ${piece.color}`, GLYPH[piece.type]));
      if (coords && i % 8 === 0) b.dataset.rank = square[1];
      if (coords && i >= 56) b.dataset.file = square[0];
      if (square === selected) b.dataset.selected = "";
      if (targets.includes(square)) b.dataset.target = "";
      if (lastMove && (lastMove.from === square || lastMove.to === square)) b.dataset.last = "";
      if (piece && piece.type === "k" && piece.color === mine && game.inCheck()) { b.dataset.check = ""; kingInCheck = square; }
      b.tabIndex = square === focusSq ? 0 : -1;
      b.disabled = !interactive;
      b.addEventListener("click", () => click(square));
      return b;
    }));
    drawHints();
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
    render(game, { flipped, interactive, coords = false, hint = null }) {
      last = { game, flipped, interactive, coords, hint };
      selected = null;
      root.querySelector(".ch-promo")?.remove();
      draw();
    },
  };
}
