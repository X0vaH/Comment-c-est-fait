# Le Bureau

Le site d'Alex Héroux : un bureau d'ordinateur dans le navigateur, avec ses projets, son CV, des jeux et des objets
démontés pièce par pièce pour comprendre comment ils marchent.

**Site : https://x0vah.github.io/le-bureau/**

[![Le bureau, avec la fenêtre « Mes créations » ouverte](docs/apercu.png)](https://x0vah.github.io/le-bureau/)

## Les applis

| Icône | Ce qu'on y fait |
|---|---|
| Bienvenue, Mes projets, Mon CV, Me contacter | Découvrir Alex, son parcours et ses projets |
| Mes créations | Ouvrir les objets démontés (voir plus bas) |
| Mon site web | Voir [x0vah.github.io](https://x0vah.github.io/) dans une fenêtre |
| Échecs | Jouer contre l'ordinateur ou à deux, apprendre deux ouvertures, voir les stats d'un joueur de chess.com |
| Dames | Jouer aux dames internationales 10×10 à deux, portées de [jeu-de-dames](https://github.com/X0vaH/jeu-de-dames) (Java) |
| Donjon | Un terminal avec quelques commandes et un jeu, porté de [donjon-console](https://github.com/X0vaH/donjon-console) (C#) |
| Nouveau modèle | Décrire un sujet et obtenir la demande à coller dans Claude Code |
| Fond d'écran | Choisir les lignes animées, le jaune uni ou une image, un GIF ou une vidéo de son ordinateur |
| Paramètres | Choisir le style du bureau (Windows XP ou 7, macOS, Linux GNOME, Linux tuiles, Vue éclatée), les icônes et la couleur de la barre |

Les fenêtres se déplacent, se redimensionnent, se réduisent et s'agrandissent. Un clic droit sur le fond permet d'ajouter une
note, de ranger les icônes ou de changer de thème.

### Échecs

- **Jouer** : contre Stockfish (niveau visé de 500, 1000, 1500, 2000 ou maximum) ou à deux sur le même écran, avec ou sans
  horloge, et une barre d'évaluation.
- **Théorie** : l'italienne (blancs) et la Caro-Kann (noirs), coup par coup, d'après deux vidéos de ChesswithAkeem. Hors des
  vidéos, Stockfish conseille. « Partie libre » laisse bouger les deux couleurs.
- **Joueurs** : les stats publiques d'un pseudo chess.com.

## Les créations

| Création | Pièces | À voir |
|---|---|---|
| [Subaru Impreza 2013 2.0i](https://x0vah.github.io/le-bureau/impreza-2013/) | 119 | Mécanique animée par l'accélérateur, prix en magasin, identification par NIV |
| [Le corps humain, musculation](https://x0vah.github.io/le-bureau/corps-humain/) | 74 | Muscles de face et de dos, superficiels puis profonds, avec exercices |
| [Tour d'ordinateur de jeu](https://x0vah.github.io/le-bureau/tour-gaming/) | 73 | Cinq parcours (démarrage, données, courant, air, branchements) et prix des pièces |
| [Locomotive à vapeur GWR Hall (1931)](https://x0vah.github.io/le-bureau/locomotive-hall/) | 118 | Chaudière et cylindre en coupe, roues et bielles animées, cinq parcours |
| [Montre mécanique](https://x0vah.github.io/le-bureau/montre-mecanique/) | 75 | Mouvement ETA 6497-1 en vue éclatée et animée, cinq parcours |

Dans chaque création, on clique une pièce pour lire sa fiche, on cherche une pièce, on isole un système, on cache des pièces
et on zoome.

Les dessins sont schématiques : avant une réparation, consulter le manuel ; pour la santé, un professionnel. Une donnée ou un
prix introuvable est indiqué « indisponible », jamais inventé. Les sources et leurs limites sont dans le `SOURCES.md` de chaque
dossier de [`creations/`](creations/).

## Vie privée

Pas de compte et pas de serveur. Les notes, réglages, fonds d'écran et parties restent dans le navigateur. Le site ne contacte
un service externe que pour :

- la fenêtre « Mon site web », quand on l'ouvre ;
- les stats d'un joueur (chess.com), quand on lance une recherche ;
- un NIV (NHTSA et EPA), quand on l'identifie. Le NIV n'est jamais conservé.

## Lancer le site en local

Il faut [Node](https://nodejs.org/) 22 ou plus récent.

```sh
git clone https://github.com/X0vaH/le-bureau.git
cd le-bureau
npm run serve
```

Puis ouvrir http://localhost:8080. Le site construit est déjà dans `docs/`. Ouvrir `docs/index.html` directement ne suffit pas :
les jeux ont besoin d'une adresse `http`.

## Modifier le site

```sh
npm ci            # installe l'outil de lint, seule dépendance
npm run build     # régénère docs/ à partir des sources
npm run verify    # validation, lint, build, fiches et tests (Chrome requis)
```

`docs/` est généré : modifier les sources, relancer `npm run build`, puis committer les deux. GitHub Pages publie `docs/`
à chaque changement de `main`.

| Pour… | Lire |
|---|---|
| comprendre l'architecture, les règles et les vérifications | [CLAUDE.md](CLAUDE.md) |
| ajouter une appli au bureau | [src/apps/README.md](src/apps/README.md) |
| ajouter une création | [creations/README.md](creations/README.md) |
| garder l'apparence cohérente | [DESIGN.md](DESIGN.md) |
| utiliser l'identification par NIV ou le serveur MCP | [services/README.md](services/README.md) |
| connaître le format des données de véhicules | [contracts/README.md](contracts/README.md) |

## Crédits

- Dessin isométrique : [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, MIT ([licence](kit/LICENSE)).
- Échecs : [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause), [Stockfish](https://github.com/nmrugg/stockfish.js)
  (GPL-3.0) et sons de vraies pièces (CC0). Détails dans [vendor/echecs/SOURCE.md](vendor/echecs/SOURCE.md).
- Réalisé par Alex, avec l'aide de Claude.

Le reste du code n'a pas encore de licence.
