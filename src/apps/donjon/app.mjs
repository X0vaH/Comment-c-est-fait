export default {
  order: 60,
  name: "Donjon",
  width: 900,
  height: 640,
  icon: `<rect x="4" y="7" width="40" height="34" rx="3" fill="url(#g-grey)" stroke="#6d6a5c"/><path d="M7 14h34v24H7z" fill="#101410"/><path d="M11 19l6 5-6 5" fill="none" stroke="#6be06b" stroke-width="3"/><path d="M20 31h10" stroke="#6be06b" stroke-width="3"/><circle cx="35" cy="20" r="3" fill="url(#g-gold)"/>`,
  page: { className: "tm", root: "tm-app", css: "terminal.css", description: "Un donjon en texte, dans un terminal : ramasse les trésors, évite les pièges et sème le monstre." },
};
