const pawn = (x, y, fill, line) => `<ellipse cx="${x}" cy="${y + 3}" rx="8" ry="5" fill="${line}"/><ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="${fill}" stroke="${line}"/>`;

export default {
  order: 50,
  name: "Dames",
  width: 580,
  height: 760,
  icon: `<rect x="5" y="5" width="38" height="38" rx="2" fill="#f0d9b5" stroke="#6d6a5c"/><path d="M15 5h9v9h-9zM33 5h10v9H33zM5 14h10v10H5zM24 14h9v10h-9zM15 24h9v9h-9zM33 24h10v9H33zM5 33h10v10H5zM24 33h9v10h-9z" fill="#8a5a34"/>${pawn(17, 18, "url(#g-grey)", "#6d6a5c")}${pawn(31, 31, "#4a4a4a", "#111")}`,
  page: { className: "da", root: "da-app", css: "dames.css", description: "Jeu de dames internationales 10×10 pour deux joueurs, sur le même écran." },
};
