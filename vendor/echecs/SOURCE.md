# Bibliothèques des échecs (copiées sans modification)

| Fichier | Version | Licence | Code source |
|---|---|---|---|
| `chess.js` (règles) | chess.js 1.4.0, `dist/esm/chess.js` | BSD-2-Clause (`LICENSE-chess.txt`) | https://github.com/jhlywa/chess.js |
| `stockfish-19-lite-single.js` et `.wasm` (moteur, un seul fil, environ 1,8 Mo) | stockfish 19.0.1 (npm), `bin/` | GPL-3.0 (`LICENSE-stockfish.txt`) | https://github.com/nmrugg/stockfish.js (basé sur https://github.com/official-stockfish/Stockfish) |

Obtenus avec `npm pack chess.js stockfish` (hors du projet : aucune dépendance npm). Les fichiers du moteur sont publiés tels
quels à côté de leur licence, sous `docs/echecs/`.
