// « Tuiles brillantes » : un carré très arrondi, un objet dedans.
import { circle, gear, GLOBE, grad, KNIGHT, line, path, rect } from "./tools.mjs";

const SQ = "M32 3C53 3 61 11 61 32S53 61 32 61 3 53 3 32 11 3 32 3z";
const tile = (a, b, inner) => path(SQ, grad(a, b)) + inner + line("M8 20Q12 6.5 32 5.5T56 20", "#fff", 1.2, 'opacity=".45"');
export default {
  bienvenue: tile("#fdfdff", "#d5dcea", path("M32 13c-9 0-15 6-15 14h30c0-8-6-14-15-14z", grad("#ffb95e", "#f0641e")) + line("M32 13V8", "#59627a", 3) + path("M20 29h24l7 20H13z", "#ffd98a", 'opacity=".55"') + `<ellipse cx="32" cy="50" rx="19" ry="4" fill="#ffc861"/>` + circle(32, 29, 4, "#fff6d8")),
  projets: tile("#4aa8ff", "#1259e0", line("M25 22v-4q0-3 3-3h8q3 0 3 3v4", "#fff", 3.5) + rect(12, 21, 40, 27, 5, "#fff") + path("M12 33h16v4h8v-4h16", "#1259e0", 'opacity=".22"') + rect(28, 31, 8, 7, 2, "#1f6df0")),
  cv: tile("#ffffff", "#e3e6ee", rect(12, 12, 40, 40, 5, "#fff", 'stroke="#c4cad8"') + path("M12 17a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v5H12z", "#ff5a4f") + circle(22, 32, 4.5, "#5b667f") + path("M14.5 44q0-6 7.5-6t7.5 6z", "#5b667f") + line("M35 30h12M35 36h12M35 42h7", "#a9b2c6", 2.6)),
  contact: tile("#63e37a", "#14a83c", rect(11, 18, 42, 29, 6, "#fff") + line("M14 22l15 13q3 2.5 6 0l15-13", "#17a840", 3.2)),
  creations: tile("#3a3f4e", "#14171f", path(gear(27, 36, 17, 12.5, 9), grad("#ffd76a", "#f08a1c")) + circle(27, 36, 5, "#1c202b") + path(gear(46, 20, 10.5, 7.3, 8), grad("#e9eef8", "#93a0b8")) + circle(46, 20, 3, "#1c202b")),
  site: tile("#2fd0c4", "#0a5f9e", circle(30, 30, 18, "#fff", 'opacity=".22"') + `<g transform="translate(9 9.5) scale(.66 .64)">${line("M32 7a25 25 0 1 0 .1 0z" + GLOBE, "#fff", 4)}</g>` + path("M35 33l19 7.5-8 3.5-3.5 8z", "#ffcf4a", 'stroke="#0b4a7c" stroke-width="2.5" stroke-linejoin="round"')),
  echecs: tile("#fff", "#dedad2", path("M3 32h29v29C11 61 3 53 3 32zM32 3c21 0 29 8 29 29H32z", "#3f7d5a") + `<g transform="translate(8 8) scale(.78)">${path(KNIGHT, "#fff", 'stroke="#1d2a24" stroke-width="3.5" stroke-linejoin="round"')}${rect(13, 50, 38, 8, 3, "#fff", 'stroke="#1d2a24" stroke-width="3.5"')}${circle(24, 20, 2.5, "#1d2a24")}</g>`),
  dames: tile("#d8893f", "#8f4a18", circle(24, 25, 13, "#5e2a0a", 'opacity=".5"') + circle(24, 23, 13, grad("#fff8ea", "#e2cfae")) + circle(24, 23, 8, "none", 'stroke="#c7ad82" stroke-width="2"') + circle(42, 43, 12, "#4a2008", 'opacity=".6"') + circle(42, 41, 12, grad("#4d4a52", "#1d1b20")) + circle(42, 41, 7, "none", 'stroke="#78737f" stroke-width="2"')),
  donjon: tile("#5d4a86", "#1d1433", path("M17 50V32a15 15 0 0 1 30 0v18z", "#8f7fb5") + path("M21 50V32a11 11 0 0 1 22 0v18z", "#0c0817") + line("M26 34l5 4.5-5 4.5M34 43h5", "#7dffa9", 2.8) + path("M12 22q4 5 0 9-4-4 0-9zM52 22q4 5 0 9-4-4 0-9z", "#ffb03a")),
  nouveau: tile("#ffd84a", "#ff9c12", path("M18 42L40 20l7 7-22 22-9 2z", "#fff") + path("M40 20l3-3q2-2 4 0l3 3q2 2 0 4l-3 3z", "#ff5e54") + path("M18 42l7 7-9 2z", "#5a3a12") + line("M17 17v10M12 22h10", "#fff", 3.5)),
  fond: tile("#241a5c", "#ff8f7a", circle(32, 33, 13, "#ffe3c4") + path("M3.2 38q14-9 28-2t29.7-4C61 53 53 61 32 61 12 61 4 54 3.2 38z", "#3a2174") + line("M5 45q13-7 26-2t28-3M8 51q12-5 24-1t24-3M15 56.5q9-3 17-.5t17-2", "#ffb9cf", 1.5)),
  parametres: tile("#c9ced8", "#7d8697", path(gear(32, 32, 22, 18, 14), "#444c5c") + circle(32, 32, 14.5, "#b9c0cd") + circle(32, 32, 12, "#444c5c") + line("M32 32V20M32 32l10.5 6M32 32l-10.5 6", "#b9c0cd", 3) + circle(32, 32, 4, "#e9edf4")),
};
