# My car — Architecture

Date : 2026-12-08. État : **révisé le 2026-12-08 : usage personnel seulement.** Les comptes, Vercel, Prisma et Better
Auth, d'abord retenus et développés en local, sont retirés (voir l'historique git).

## 1. Intention

Le propriétaire entre le NIV d'un véhicule, obtient son identification, voit son anatomie isométrique quand elle
existe, et consulte des spécifications dont chaque valeur a une source.

- **Buts :** plusieurs véhicules, données sourcées, l'Impreza 2013 comme référence, site gratuit qui fonctionne sans IA.
- **Hors périmètre :** la 3D, la rotation de la caméra, les comptes, plusieurs utilisateurs, un backend.
- **Échec à éviter :** une valeur inventée, une valeur d'une autre motorisation, un dessin présenté comme celui d'un véhicule qu'il n'est pas.

## 2. Choix

Site statique sur GitHub Pages, généré depuis le dépôt. Le décodage du NIV et l'ajout d'un véhicule se font en ligne de
commande, sur l'ordinateur du propriétaire. Aucune base de données : le dépôt est la source de vérité.

## 3. Vue d'ensemble

```
npm run add ──> motif du NIV ──> NHTSA vPIC ──> configuration (data/) + vehicles.json « en préparation »
                                                        │
                        session Claude Code : anatomy + vehicle-data, validation du propriétaire
                                                        │
vehicles/ + data/ ──> build.mjs ──> docs/ (GitHub Pages)

Serveur MCP local (lecture seule) ──> services/ et data/
```

## 4. Parcours d'un NIV et file d'attente

1. Le NIV est demandé au clavier (ni historique du terminal, ni journaux de npm) et validé (17 caractères, chiffre de contrôle).
2. Un **motif** est construit : positions 1 à 8, 10 et 11, le reste masqué par `*`. Le numéro de série n'est jamais envoyé ni conservé.
3. Cache local `.cache/` (ignoré par git) ; sinon, appel à vPIC.
4. Association aux **configurations**. Un champ absent de vPIC n'exclut rien ; un champ contradictoire exclut.
5. Véhicule publié : sa page est indiquée. Sinon : configuration (champs inconnus à `null`) et entrée « en préparation ».
6. Les champs inconnus sont signalés ; le propriétaire peut les préciser (`user_provided`).
7. Construction, validation et publication : [vehicles/README.md](../../../vehicles/README.md).

Ni le NIV ni le motif ne sont écrits dans `data/`, `vehicles/` ou `docs/`. À vérifier : le décodage par motif sur
plusieurs véhicules canadiens (essayé sur un seul motif d'Impreza).

## 5. Données

Fichiers JSON de `data/` (configurations, sources, spécifications, rappels), aux formats de
[contracts/README.md](../../../contracts/README.md). Une spécification vise une configuration exacte. L'historique est
celui de git. Les fiches de pièces sont dans `vehicles/<slug>/parts/`.

## 6. Sources

| Besoin | Source | État |
|---|---|---|
| Identification | NHTSA vPIC (limite de débit automatique, non chiffrée) | essayé |
| Fluides, intervalles | manuel du propriétaire et carnet d'entretien, saisis à la main avec la page | à obtenir |
| Rappels | Transport Canada, NHTSA | déjà utilisé |
| Consommation | EPA fueleconomy.gov | déjà utilisé |
| Fournisseurs commerciaux de données | coût et droit de republier à évaluer | non évalué |

Les capacités actuelles viennent de Mitchell 1 ProDemand (service payant). Proposition : les remplacer par celles du
manuel du propriétaire. En attendant, elles restent affichées avec leur source.

Cache d'un décodage : 1 an. Prix de plus de 30 jours : signalés comme périmés par le MCP.

## 7. Sécurité

- Aucune clé ni secret : le site et les outils n'en demandent pas.
- Aucun vrai NIV ni numéro de série dans un fichier, le cache, les journaux, les tests ou git (testé).
- La file, une fois poussée, est publique : année, marque, modèle et motorisation des véhicules.

## 8. MCP

Utile aux agents pour consulter les données, pas au site. Serveur local en lecture seule : `decode_vin`,
`get_vehicle_specs`, `get_engine_specs`, `get_fluid_capacities`, `get_maintenance_schedule`, `get_vehicle_components`.

## 9. Anatomie (sans 3D)

Là : sélection, isolation, masquage, vue éclatée, fiches, zoom, déplacement. Reporté : composants internes, seulement
avec une référence, et marqués « schéma ».

## 10. Responsabilités

| | `anatomy` | `vehicle-data` | agent principal |
|---|---|---|---|
| Écrit dans | `vehicles/*/geometry/`, `vehicles/*/parts/` (noms, rôles), `src/`, `kit/` | `data/`, `services/`, `mcp/` | `contracts/`, `build.mjs`, `scripts/`, `README.md`, `model.mjs` |
| Ne touche pas | données techniques | moteur graphique | |

## Sources de ce document

Consultée le 2026-12-08 : <https://vpic.nhtsa.dot.gov/api/>.
