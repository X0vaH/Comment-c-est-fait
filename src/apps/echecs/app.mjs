export default {
  order: 40,
  name: "Échecs",
  width: 880,
  height: 720,
  icon: `<rect x="5" y="5" width="38" height="38" rx="2" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M13 5h8v8h-8zM29 5h8v8h-8zM5 13h8v8H5zM21 13h8v8h-8zM37 13h6v8h-6zM13 21h8v8h-8zM29 21h8v8h-8zM5 29h8v8H5zM21 29h8v8h-8zM37 29h6v8h-6zM13 37h8v6h-8zM29 37h8v6h-8z" fill="#4a5a78"/><circle cx="24" cy="17" r="5" fill="url(#g-gold)" stroke="#9a6d0a"/><path d="M20 24h8l3 9h-14zM15 33h18v4H15z" fill="url(#g-gold)" stroke="#9a6d0a"/>`,
  page: { className: "ch", root: "ch-app", css: "chess.css", connect: ["https://api.chess.com"], description: "Une partie d'échecs contre l'ordinateur ou à deux, une section Théorie pour apprendre l'italienne et la Caro-Kann, et les stats des joueurs de chess.com." },
};
