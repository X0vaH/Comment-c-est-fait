// Styles du bureau, au choix dans Paramètres. Couleurs et formes : src/page/os.css et src/page/desktop-styles.css.
// id : body[data-os] ; name : dans Paramètres ; icons : jeu d'icônes assorti (src/icons/) ; bar : couleur d'origine de la barre ; start : texte du
// bouton du menu ; only : seules icônes posées sur le bureau, à droite (les autres sont dans le dock) ;
// tiled : les fenêtres se partagent l'écran.
const MAIN = ["projets", "cv", "contact", "creations"];
export const STYLES = [
  { id: "xp", name: "Windows XP", icons: "origine", bar: "#245edb", start: "démarrer" },
  { id: "7", name: "Windows 7", icons: "origine", bar: "#2b4d73" },
  { id: "macos", name: "macOS", icons: "tuiles", bar: "#e9e6f0", only: MAIN },
  { id: "gnome", name: "Linux GNOME", icons: "plat", bar: "#121014", start: "Applis", only: MAIN },
  { id: "linux-tuiles", name: "Linux tuiles", icons: "verre", bar: "#1a142f", tiled: true },
  { id: "eclatee", name: "Vue éclatée", icons: "objets", bar: "#ffffff", start: "Le Bureau" },
];
