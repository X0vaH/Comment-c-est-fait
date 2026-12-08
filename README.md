# My car

**L'anatomie interactive de ma voiture, pièce par pièce.**

**Site : https://x0vah.github.io/My-car/**

Projet personnel : un site statique, gratuit, sans compte ni serveur, pensé pour plusieurs véhicules.

## Ce que fait le site

- **Anatomie isométrique** de chaque véhicule construit : pièces par système, nommées en français et en anglais.
- **Pièce ou système** : un clic l'isole, avec sa fiche et les liens de magasin ; recherche, masquage, zoom.
- **NIV** (page « Mes véhicules ») : identité, rappels et consommation ; pour un véhicule enregistré, huiles, capacités
  et rappels en français. Le NIV n'est ni conservé ni affiché, et son numéro de série ne quitte pas l'appareil.
- **Exporter en PDF** le résultat du NIV, par l'impression du navigateur.
- Boutons vers Canadian Tire, PA Super, NAPA et ProDemand ; thème clair ou sombre.

## Utiliser

```
git clone https://github.com/X0vaH/My-car.git
cd My-car
npm run build
```

Ouvrir `docs/index.html`. Node 22 ou plus récent, aucune dépendance.

| Commande | Rôle |
|---|---|
| `npm run build` | construit le site dans `docs/` |
| `npm run check` | vérifie les fiches |
| `npm test` | tests (Chrome requis) |
| `npm run audit`, `npm run lines` | vérifient la géométrie |
| `npm run vin` | décode un NIV au terminal |
| `npm run add` | ajoute un véhicule à la file « en préparation » ([suite](vehicles/README.md)) |
| `npm run new-vehicle -- <slug> "<Titre>"` | gabarit d'un véhicule |
| `npm run preview` | refait l'image de la galerie |
| `npm run mcp` | serveur MCP local en lecture seule (`claude mcp add my-car -- node mcp/server.mjs`) |

Le NIV est demandé au clavier : ne le mettez pas dans la commande, l'historique du terminal le garderait.

## Sources

| Information | Source |
|---|---|
| Identification par NIV | [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) |
| Rappels d'un véhicule enregistré (français) | [Transport Canada](https://data.tc.gc.ca) |
| Rappels des autres véhicules (marché américain, anglais) | [NHTSA](https://www.nhtsa.gov/recalls) |
| Consommation | [EPA, fueleconomy.gov](https://www.fueleconomy.gov/) |
| Huiles, capacités, prix, dessin | propres à chaque véhicule : `vehicles/<slug>/SOURCES.md` |

Les dessins sont schématiques, pas des modèles du constructeur : avant d'entretenir ou de réparer, consultez le manuel.

## Crédits

Le moteur de dessin (`kit/`) vient du projet [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous licence MIT
([kit/LICENSE](kit/LICENSE)). Dessin, données et fiches : Alex, avec l'aide de Claude.
