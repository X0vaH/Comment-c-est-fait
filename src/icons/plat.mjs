// « Plat à tranche » : couleurs plates, avec une tranche foncée en bas.
import { circle, GLOBE, line, path, rect } from "./tools.mjs";

const lip = (x, y, w, h, r, c, d) => rect(x, y + 5, w, h, r, d) + rect(x, y, w, h, r, c);
export default {
  bienvenue: lip(6, 22, 52, 32, 7, "#f6d9a8", "#c79255") + path("M14 30L32 14l18 16z", "#f6d9a8") + path("M32 5L3 28q-1 5 5 4L32 14l24 18q6 1 5-4z", "#e2543f") + rect(26, 34, 12, 20, 6, "#7a4524") + circle(35, 45, 1.5, "#f8d99a") + rect(13, 36, 8, 8, 2, "#5aa7d6") + rect(43, 36, 8, 8, 2, "#5aa7d6"),
  projets: lip(5, 12, 54, 41, 7, "#3584d6", "#1d559a") + path("M5 19a7 7 0 0 1 7-7h12l6 6h29v4H5z", "#1d559a") + rect(5, 21, 54, 32, 6, "#5aa5ef") + line("M24 31l-7 6 7 6M40 31l7 6-7 6", "#fff", 3.6),
  cv: lip(11, 5, 42, 49, 6, "#fbfaf8", "#c3beb6") + rect(17, 12, 15, 17, 3, "#8a55b8") + circle(24.5, 18.5, 3.5, "#fff") + path("M18.5 29q0-6 6-6t6 6z", "#fff") + line("M38 15h9M38 22h9M18 37h28M18 44h20", "#9b968f", 3),
  contact: lip(5, 13, 54, 39, 7, "#f7f4ee", "#bfb7aa") + path("M5 47V20l19 14zM59 47V20L40 34z", "#e4dfd5") + line("M8 17l20 16q4 3 8 0l20-16", "#e2543f", 4),
  creations: lip(8, 30, 21, 21, 4, "#f0b429", "#b57c0c") + lip(35, 30, 21, 21, 4, "#35a67a", "#1c6a4c") + lip(21, 6, 22, 21, 4, "#e2543f", "#9f2f20") + circle(18.5, 40.5, 4, "#b57c0c") + circle(45.5, 40.5, 4, "#1c6a4c") + circle(32, 16.5, 4, "#9f2f20"),
  site: circle(32, 35, 26, "#1d559a") + circle(32, 30, 26, "#5aa5ef") + `<g transform="translate(0 -2)">${line(GLOBE, "#fff", 2.6)}</g>`,
  echecs: lip(6, 6, 52, 47, 8, "#ece4d6", "#a99c86") + path("M6 14a8 8 0 0 1 8-8h18v24H6zM32 30h26v15a8 8 0 0 1-8 8H32z", "#6b8f71") + path("M32 11a7 7 0 0 1 4.5 12.3Q38 32 43 39q2 2 2 7H19q0-5 2-7 5-7 6.5-15.7A7 7 0 0 1 32 11z", "#2f2b33"),
  dames: circle(38, 40, 20, "#1a181c") + circle(38, 36, 20, "#45414c") + circle(38, 36, 13, "none", 'stroke="#77717f" stroke-width="3"') + circle(24, 28, 20, "#9f2f20") + circle(24, 24, 20, "#e9604b") + path("M14 29l-2-11 7 4 5-7 5 7 7-4-2 11z", "#ffe2a6"),
  donjon: path("M10 58V22h44v36z", "#5d5566") + path("M7 7h10v6h9V7h12v6h9V7h10v18H7z", "#8d8499") + path("M10 25h44v29H10z", "#766d82") + path("M23 54V41a9 9 0 0 1 18 0v13z", "#2a2530") + line("M27 43l4 3.5-4 3.5", "#7be08f", 2.6) + rect(16, 30, 5, 8, 2.5, "#ffcf5c") + rect(43, 30, 5, 8, 2.5, "#ffcf5c"),
  nouveau: lip(6, 6, 52, 47, 12, "#35b27a", "#1c6a4c") + line("M32 17v25M19.5 29.5h25", "#fff", 7),
  fond: lip(5, 8, 54, 44, 7, "#5fc6d8", "#28707f") + circle(44, 21, 7, "#ffd964") + path("M5 40q14-15 28-3t26-2v10a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7z", "#e9604b") + path("M5 46q14-8 27-2t27-3v4a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7z", "#8a2f52"),
  parametres: lip(6, 6, 52, 47, 9, "#6f7686", "#434857") + line("M16 18h32M16 30h32M16 42h32", "#424756", 5) + circle(26, 18, 5.5, "#fff") + circle(40, 30, 5.5, "#ffcf5c") + circle(22, 42, 5.5, "#fff"),
};
