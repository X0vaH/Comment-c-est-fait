# Bibliothèques des échecs (copiées sans modification, sauf les sons)

| Fichier | Version | Licence | Code source |
|---|---|---|---|
| `chess.js` (règles) | chess.js 1.4.0, `dist/esm/chess.js` | BSD-2-Clause (`LICENSE-chess.txt`) | https://github.com/jhlywa/chess.js |
| `stockfish-19-lite-single.js` et `.wasm` (moteur, un seul fil, environ 1,8 Mo) | stockfish 19.0.1 (npm), `bin/` | GPL-3.0 (`LICENSE-stockfish.txt`) | https://github.com/nmrugg/stockfish.js (basé sur https://github.com/official-stockfish/Stockfish) |
| `son-*.mp3` (sons) | montage du 2026-12-23, voir plus bas | CC0 1.0 (domaine public) | https://freesound.org/people/simone_ds/sounds/366065/ et https://freesound.org/people/el_boss/packs/30764/ |

Bibliothèques obtenues avec `npm pack chess.js stockfish` (hors du projet : aucune dépendance npm). Les fichiers du moteur sont publiés tels
quels à côté de leur licence, sous `docs/echecs/`.

## Sons

De vraies pièces d'échecs sur un échiquier en bois ; aucun son fabriqué. Les chocs viennent de « chess pieces.wav » de
simone_ds, le glissement de « Piece Slide » (546118) d'el_boss, tous deux CC0 sur Freesound. Extraits déjà découpés pris dans
les dépôts GitHub Pxxny/Chess-Career-Mode, 1ChilleHotdogPro/Chauss et brianhliou/mistboard, qui en indiquent la source et la licence.
Montage : chaque coup est un court glissement (70 à 85 ms, faible) puis un choc ; une prise, deux chocs ; un échec, un coup posé
puis un choc franc ; le mat, un roi qui tombe et roule (chocs de plus en plus faibles et rapprochés). Vitesse et hauteur d'origine.
