# Comment c'est fait?

**Comprendre comment les choses marchent, pièce par pièce.** Une « création » par sujet, nommée en français et en anglais.

**Site : https://x0vah.github.io/Comment-c-est-fait/**

| Création | Contenu | Dessin |
|---|---|---|
| Subaru Impreza 2013 2.0i | 119 pièces, fiches et prix en magasin, accélérateur, NIV | isométrique |
| Corps humain | 225 muscles, os, organes, vaisseaux, nerfs… et leur utilité | planches |

Projet personnel : site statique, gratuit, sans compte, sans serveur et sans dépendance.

## Démarrer

Node 22 ou plus récent.

```
git clone https://github.com/X0vaH/Comment-c-est-fait.git
cd Comment-c-est-fait
npm run build
```

Ouvrir `docs/index.html`.

## Utiliser le site

L'accueil est un bureau d'ordinateur ([DESIGN.md](DESIGN.md)).

| Pour | Faire |
|---|---|
| Ouvrir une icône | cliquer ; on peut aussi la déplacer, et déplacer les fenêtres |
| Voir les créations ou mon site | « Mes créations », « Mon site web » |
| Créer un nouveau modèle | « Nouveau modèle » : écrire, copier le prompt, le coller dans Claude Code |
| Changer le fond d'écran | « Fond d'écran » : MP4, WebM, GIF ou image ; les anciens restent dans la liste |
| Changer de style (Windows XP, 7, 10, 11) et la couleur de la barre | « Paramètres » ; s'applique aussi aux pages des créations |
| Voir les dates de création | cliquer la date dans la barre |

Fonds d'écran, réglages et positions restent dans le navigateur ; rien n'est envoyé.

Sur la page d'une création :

| Pour | Faire |
|---|---|
| Voir une pièce | cliquer dessus, ou la chercher (touche `/`) |
| Isoler un système | cliquer son nom dans la liste |
| Cacher une couche (ex. les muscles) | l'icône d'œil |
| Zoomer | molette, boutons + et −, touches `+` `-`, ou pincement |
| Identifier un véhicule | NIV sous l'anatomie de l'auto ; exportable en PDF |

Le NIV n'est ni conservé ni affiché, et son numéro de série ne quitte pas l'appareil.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run build` | construit le site dans `docs/` |
| `npm run check` | vérifie les fiches |
| `npm test` | tests (Chrome requis) |
| `npm run audit`, `npm run lines` | vérifient la géométrie isométrique |
| `npm run preview` | refait les images de l'accueil (puis `npm run build`) |
| `npm run vin` | décode un NIV au terminal (demandé au clavier, jamais en argument) |
| `npm run add` | met un véhicule « en préparation » |
| `npm run new-vehicle -- <slug> "<Titre>"` | gabarit d'un véhicule |
| `npm run mcp` | serveur MCP en lecture seule (`claude mcp add comment-cest-fait -- node mcp/server.mjs`) |

## Ajouter une création

Icône « Nouveau modèle », ou voir [creations/README.md](creations/README.md). Les sous-agents de Claude Code sont dans
`.claude/agents/` : `collect-data` (recherche vérifiée), `anatomy` (dessin), `code-review`. Pour travailler sur le code : [CLAUDE.md](CLAUDE.md).

## Fiabilité et sources

Les dessins sont **schématiques**. Avant d'entretenir ou de réparer, consulter le manuel ; pour la santé, un professionnel.

| Information | Source |
|---|---|
| Identification par NIV | [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) |
| Rappels (véhicule enregistré / autres) | [Transport Canada](https://data.tc.gc.ca) / [NHTSA](https://www.nhtsa.gov/recalls) |
| Consommation | [EPA](https://www.fueleconomy.gov/) |
| Auto : huiles, capacités, prix | [SOURCES.md](creations/impreza-2013/SOURCES.md) |
| Corps humain (textes non vérifiés un à un) | [SOURCES.md](creations/corps-humain/SOURCES.md) |

## Crédits

Le moteur isométrique (`kit/`) vient de [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, licence MIT
([kit/LICENSE](kit/LICENSE)). Dessin, données et fiches : Alex, avec l'aide de Claude.
