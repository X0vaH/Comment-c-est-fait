# My car

**L'anatomie interactive de ma voiture, pièce par pièce.**

![Subaru Impreza 2013 en isométrique](docs/impreza-2013/preview.png)

**Site : https://x0vah.github.io/My-car/**

Projet personnel : un site statique, gratuit, sans compte ni serveur. Un véhicule est construit, ma **Subaru Impreza
2013 2.0i berline** (FB20, CVT, intégrale).

## Ce que fait le site

- **Anatomie isométrique** : 119 pièces en 11 systèmes, nommées en français et en anglais.
- **Pièce ou système** : un clic l'isole, avec sa fiche et les liens de magasin ; recherche, masquage, zoom.
- **NIV** (page « Mes véhicules ») : identité, rappels et consommation ; pour un véhicule enregistré, huiles, capacités
  et rappels en français. Le NIV n'est ni conservé ni affiché, et son numéro de série ne quitte pas l'appareil.
- **Exporter en PDF** le résultat du NIV, par l'impression du navigateur.
- Boutons vers Canadian Tire, PA Super, NAPA et ProDemand ; thème clair ou sombre.

Pas encore fait : phares, ampoules et caisse ([pièces manquantes](docs/inventaire-impreza.md)) ;
[composants internes](docs/composants-internes.md).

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

| Information | Source | Consultée |
|---|---|---|
| Identification par NIV | [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) | à chaque recherche |
| Huiles, liquides, capacités | Mitchell 1 ProDemand, *Fluid Capacities*, 2013 Subaru Impreza Base 2.0L (impression du propriétaire, service par abonnement) | 2026-12-07 |
| Rappels de l'Impreza, en français (résumés) | [Transport Canada](https://data.tc.gc.ca) : 2013063, 2018606, 2019104, 2019191 | 2026-12-07 |
| Rappels des autres véhicules | [NHTSA](https://www.nhtsa.gov/recalls) (marché américain, en anglais) | à chaque recherche |
| Consommation | [EPA, fueleconomy.gov](https://www.fueleconomy.gov/) | à chaque recherche |
| Prix et liens | [Canadian Tire](https://www.canadiantire.ca), [PA Super](https://pasuper.com), [NAPA](https://www.napacanada.com) ; date dans chaque fiche | décembre 2026 |
| Composants internes (à venir) | sources citées dans [composants-internes.md](docs/composants-internes.md) | 2026-12-08 |

Les types de fluides marqués « à confirmer » se vérifient dans le manuel du propriétaire. La dimension des pneus
(205/55 R16) n'a pas de source documentée. Le dessin est schématique, pas un modèle du constructeur
([vérifications](docs/verification.md)) : avant d'entretenir ou de réparer, consultez le manuel.

## Crédits

Le moteur de dessin (`kit/`) vient du projet [anatomy](https://github.com/wheresryan22/anatomy) de Ryan, sous licence MIT
([kit/LICENSE](kit/LICENSE)). Dessin, données et fiches : Alex, avec l'aide de Claude.
