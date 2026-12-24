# Design du bureau

Direction : **un bureau d'ordinateur** au style choisi par le visiteur, rétro (Windows XP) par défaut. Idée de départ : le gabarit
« DeskTales » (l'idée seulement, aucune image ni texte repris).
Ces règles valent pour l'accueil et les applis. Les couleurs sont les variables `--d-*` de `src/page/gallery.css`.

## Apparence

- Polices du système seulement, aucune police téléchargée.
- Icônes dessinées en SVG. Aucun logo ni image de Microsoft, d'Apple ou d'une distribution Linux.
- Le style change la barre, les icônes, la police et les fenêtres, sur le bureau comme sur les pages des créations et des jeux.
- Thème clair et thème sombre partout, sans recharger la page. Le terminal du donjon reste toujours sombre.
- Texte en français seulement.

## Styles et icônes

Au choix dans Paramètres, gardés dans le navigateur (`ccf-barre`). Liste : `src/styles.mjs`.

| Style | Ce qui le distingue | Icônes assorties |
|---|---|---|
| Windows XP (par défaut), Windows 7 | Barre en haut, bouton démarrer | D'origine (`app.mjs`) |
| macOS | Dock en bas qui grossit sous la souris, boutons ronds à gauche | Tuiles brillantes |
| Linux GNOME | Dock à gauche, heure au centre, applis en plein écran | Plat à tranche |
| Linux tuiles | Les fenêtres se partagent l'écran, lanceur au clavier à gauche | Verre teinté |
| Vue éclatée | Dessin technique : quadrillage, cartouche sous chaque fenêtre, barre en bas | Objets démontables, qui s'écartent au survol |

- Chaque jeu d'icônes (`src/icons/`) va avec tous les styles.
- Avec un dock, seules quatre icônes restent sur le bureau. Sur un petit écran : ni dock ni tuiles, toutes les icônes en rangée.
- Ajouter un style : une ligne dans `src/styles.mjs`, ses couleurs dans `src/page/os.css` (et `_commun/app.css` pour les jeux), sa
  disposition dans `src/page/desktop-styles.css`.

## Fond d'écran

- « Lignes » par défaut (`src/page/desk/lignes.js`) : des collines faites de traits, aux couleurs de l'heure, toujours la nuit en
  thème sombre. La souris les tire, un clic lance une onde. « Linux tuiles » et « Vue éclatée » ont leurs propres couleurs.
- Au choix : jaune uni (olive foncé en thème sombre) ou un fichier personnel, gardé dans le navigateur et jamais publié.
- C'est la seule animation du bureau. Elle est immobile sans la souris si le système demande moins de mouvement.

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
