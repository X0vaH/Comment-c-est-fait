# DESIGN.md — page d'accueil

Direction : **un bureau d'ordinateur rétro**, d'après la capture du gabarit « DeskTales » fournie par le
propriétaire (idée seulement : aucune image ni texte repris). Accueil seulement. Jetons : `--d-*` de
`src/page/gallery.css`.

- Fond d'écran « Lignes » par défaut (`src/page/desk/lignes.js`) : des collines faites de traits, aux couleurs de l'heure de
  l'ordinateur (toujours la nuit en thème sombre). La souris les tire, un clic lance une onde. Au choix : jaune uni (olive
  foncé en thème sombre) ou un fichier personnel (local, jamais publié).
- Barre des tâches en haut (style XP ou 7 et couleur au choix, dans « Paramètres ») : bouton « démarrer »,
  logo du thème, date et heure ; les fonds d'écran déjà choisis sont gardés. L'horloge qui ouvre un calendrier des dates
  de création. Aucun logo ni image de Microsoft.
- Une création s'ouvre sur le bureau, sans changer de page, en trois fenêtres : « Légende » et « Anatomie » en haut,
  « Informations » (fiche, parcours, prix, NIV) en bas. Plusieurs créations à la fois, chacune ouverte tant qu'on ne la ferme pas ; sous 900 px, une seule fenêtre.
- Toutes les fenêtres se redimensionnent par le coin. Clic droit sur le fond : notes (gardées dans le navigateur),
  fond d'écran, rangement des icônes, thème, paramètres.
- Icône « Échecs » : partie contre Stockfish (dans le navigateur), dans une fenêtre qui charge `echecs/` à l'ouverture.
  Niveaux 500 et 1000 imités (Stockfish ne descend pas sous 1320 Elo) : Elo visé, approximatif.
  Onglet « Théorie » : italienne (blancs) et Caro-Kann (noirs) d'après deux vidéos ; chaque conseil dit s'il vient de la
  vidéo ou de Stockfish. Partie à deux sur le même écran, sans moteur adverse. Barre d'évaluation (Stockfish à pleine force) dans les deux
  onglets. Sons de vraies pièces en bois (CC0, `vendor/echecs/`).
  Dans « Théorie », « Partie libre » : on bouge les deux couleurs, avec les flèches de la vidéo ou de Stockfish pour chacune.
  Onglet « Joueurs » : stats publiques d'un pseudo chess.com, demandées à chess.com seulement quand on cherche. Deux boutons cachent la barre et coupent les sons.
- Icône « Dames » : dames 10×10 à deux sur le même écran, règles de l'application Android du propriétaire.
- Icônes « Mes projets », « Mon CV » et « Me contacter » : juste après « Bienvenue », pour un recruteur pressé. Les mêmes
  textes se lisent dans le terminal (`projets`, `cv`, `contact`).
- Icône « Donjon » : un terminal toujours sombre, où le donjon C# du propriétaire se joue au clavier ou avec des boutons.
- Un jeu dont la fenêtre est fermée ou réduite se met en pause.
- Le thème clair ou sombre change sans recharger la page.
- Icônes style XP dessinées en SVG, déplaçables (positions gardées dans le navigateur), ouvertes d'un clic, rangées en
  colonnes selon la hauteur de l'écran.
- Fenêtres blanches, contour noir de 2 px, coins arrondis, ombre décalée sans flou ; déplaçables, fermables.
- Grand titre en caractères étroits à empattement ; le reste en police du système. Aucun téléchargement.
- Le style choisi (XP ou 7) change aussi les icônes, la police et les fenêtres (`src/page/os.css`), sur le
  bureau comme sur les pages des créations.
- Texte en français seulement. Aucune animation, sauf le fond « Lignes » (immobile sans la souris si le
  système demande moins de mouvement) ; aucune pièce « au hasard ».
- Petit écran : icônes en rangée, une fenêtre à la fois, rien à déplacer.
