# Design du bureau

Direction : **un bureau d'ordinateur rétro**, inspiré du gabarit « DeskTales » (l'idée seulement, aucune image ni texte repris).
Ces règles valent pour l'accueil et les applis. Les couleurs sont les variables `--d-*` de `src/page/gallery.css`.

## Apparence

- Fenêtres blanches, contour noir de 2 px, coins arrondis, ombre décalée sans flou.
- Grand titre en caractères étroits à empattement ; le reste en police du système. Aucune police téléchargée.
- Icônes dessinées en SVG. Aucun logo ni image de Microsoft.
- Le style choisi (XP ou 7) change la barre, les icônes, la police et les fenêtres (`src/page/os.css`), sur le bureau comme sur
  les pages des créations.
- Thème clair et thème sombre partout, sans recharger la page. Le terminal du donjon reste toujours sombre.
- Texte en français seulement.

## Fond d'écran

- « Lignes » par défaut (`src/page/desk/lignes.js`) : des collines faites de traits, aux couleurs de l'heure, toujours la nuit en
  thème sombre. La souris les tire, un clic lance une onde.
- Au choix : jaune uni (olive foncé en thème sombre) ou un fichier personnel, gardé dans le navigateur et jamais publié.
- C'est la seule animation du bureau. Elle est immobile sans la souris si le système demande moins de mouvement.
  Elle s'arrête aussi sous une fenêtre agrandie, et son dessin est limité à 2,5 millions de pixels sur un écran très dense.

## Fenêtres

- Déplaçables, redimensionnables par le coin, réduites ou agrandies depuis la barre des tâches.
- Une création s'ouvre sans changer de page, en trois fenêtres : « Légende » et « Anatomie » en haut, « Informations » en bas.
  Plusieurs créations peuvent rester ouvertes.
- Sous 900 px, une création tient dans une seule fenêtre. Sur un petit écran : icônes en rangée, une fenêtre à la fois, rien à déplacer.
- Un jeu dont la fenêtre est fermée ou réduite se met en pause.

## Icônes et contenu

- Ouvertes d'un clic, déplaçables, rangées en colonnes selon la hauteur de l'écran.
- « Mes projets », « Mon CV » et « Me contacter » suivent « Bienvenue », pour un recruteur pressé. Les mêmes textes se lisent dans
  le terminal (`projets`, `cv`, `contact`).
- L'horloge ouvre un calendrier des dates de création.

## Échecs

- L'Elo est « visé, approximatif » : Stockfish ne descend pas sous 1320, les niveaux 500 et 1000 sont imités.
- Dans « Théorie », chaque conseil dit s'il vient de la vidéo ou de Stockfish.
- Deux boutons cachent la barre d'évaluation et coupent les sons. Les sons sont ceux de vraies pièces en bois.
