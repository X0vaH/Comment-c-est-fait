# Comment c'est fait?

Une encyclopédie illustrée pour comprendre comment les choses marchent, pièce par pièce.

**Site : https://x0vah.github.io/Comment-c-est-fait/**

## Les créations

| Création | Ce qu'on y trouve |
|---|---|
| Subaru Impreza 2013 2.0i | 119 pièces avec leur fiche, prix en magasin, accélérateur qui anime la mécanique, identification par NIV |
| Le corps humain — musculation | 74 muscles squelettiques d'un homme musclé, de face et de dos, superficiels puis profonds, avec fiches et filtre par groupe, en planches |
| Tour d'ordinateur de jeu | 73 éléments avec leur fiche, 5 parcours de fonctionnement, prix des 8 pièces à acheter |

## Le bureau

L'accueil fonctionne comme un bureau d'ordinateur.

- Icônes à déplacer et à ouvrir ; menu démarrer, date, heure et calendrier des créations.
- Fenêtres à déplacer, à redimensionner et à fermer.
- Chaque création s'ouvre en trois fenêtres : « Légende », « Anatomie » et « Informations ». Plusieurs créations peuvent
  rester ouvertes en même temps.
- Fond d'écran animé « Lignes », qui suit l'heure et la souris ; jaune uni ou fichier personnel au choix.
- Clic droit sur le fond : nouvelle note, fond d'écran, rangement des icônes, thème et paramètres.
- Fond d'écran personnel : vidéo, GIF ou image.
- Style Windows XP ou 7, couleur de la barre des tâches au choix.
- Thème clair ou sombre, sans recharger la page.
- **Barre des tâches** : chaque fenêtre ouverte a sa touche ; on peut la réduire, la restaurer ou l'agrandir (double-clic sur la barre
  de titre). Les trois fenêtres d'une création se réduisent et s'agrandissent aussi.
- **Échecs** : une partie contre l'ordinateur ou à deux sur le même écran, barre d'évaluation, avec cadence au choix (1, 3 + 2, 5, 10 ou 30 minutes, ou sans horloge) et
  niveau visé de 500, 1000, 1500, 2000 ou maximum. La partie se poursuit après un rechargement.
  La section **Théorie** apprend l'italienne (blancs) et la Caro-Kann (noirs) coup par coup, d'après deux vidéos de
  ChesswithAkeem ; hors des vidéos, Stockfish conseille. La section **Joueurs** montre les stats publiques d'un pseudo chess.com.
- **Dames** : dames internationales 10×10 à deux sur le même écran, portées de [jeu-de-dames](https://github.com/X0vaH/jeu-de-dames) (Java).
- **Mes projets**, **Mon CV** et **Me contacter** : textes dans `src/apps/_commun/profil.js`.
- **Donjon** : un terminal avec quelques commandes (`projets`, `cv`, `contact`, `ouvrir`, `aide`) et le jeu porté de [donjon-console](https://github.com/X0vaH/donjon-console) (C#).
- « Nouveau modèle » : on décrit un sujet et le site écrit la demande à donner à Claude Code.

Notes, fonds d'écran, réglages, positions des icônes et parties en cours restent dans le navigateur.

## Explorer une création

- Cliquer une pièce pour voir sa fiche : nom, rôle et caractéristiques.
- Chercher une pièce, isoler un système ou cacher des pièces.
- Zoomer et se déplacer dans le dessin.
- **Tour d'ordinateur :** suivre le démarrage, les données en jeu, le courant, l'air et la chaleur, et les branchements.
- **Prix :** chaque prix relevé porte sa date. Un prix absent est indiqué, jamais inventé.
- **Impreza :** le NIV donne l'identification du véhicule, les huiles et capacités, les rappels et la consommation, avec
  export en PDF. Le NIV n'est jamais conservé.

## Fiabilité

Les dessins sont schématiques. Avant une réparation, consulter le manuel ; pour la santé, un professionnel.
Les sources et leurs limites sont données pour chaque création :
[Impreza](creations/impreza-2013/SOURCES.md), [corps humain](creations/corps-humain/SOURCES.md),
[tour d'ordinateur](creations/tour-gaming/SOURCES.md).

## Technique

Site statique généré avec Node, sans compte, sans serveur et sans dépendance npm. Pour essayer le site en local : `npm run serve`, puis http://localhost:8080 (les jeux ne démarrent pas depuis un fichier ouvert directement). Les échecs utilisent
[chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause) pour les règles et
[Stockfish](https://github.com/nmrugg/stockfish.js) (GPL-3.0) pour l'adversaire et l'évaluation, copiés tels quels dans `vendor/echecs/`
avec leur licence (voir `SOURCE.md`). Le moteur isométrique vient de
[anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous licence MIT ([kit/LICENSE](kit/LICENSE)).
Réalisé par Alex, avec l'aide de Claude.
