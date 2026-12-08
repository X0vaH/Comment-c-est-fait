# My car — Architecture cible (Phase 2)

Date : 2026-12-08. État : **validé le 2026-12-08, avec Prisma à la place de Supabase**. Rien de ce document n'est encore développé.

## 1. Intention

Une personne entre le NIV de son véhicule, obtient son identification, voit l'anatomie isométrique de sa voiture
quand elle existe, et consulte des spécifications dont chaque valeur a une source.

- **Buts :** plusieurs véhicules, plusieurs utilisateurs, données sourcées, l'Impreza 2013 comme référence.
- **Hors périmètre :** la 3D (décision du 2026-12-08). Pas de rotation libre de la caméra.
- **Échec à éviter :** une valeur inventée, une valeur d'une autre motorisation, un dessin présenté comme celui d'un véhicule qu'il n'est pas.

## 2. Approches

| | A. Prisma Postgres + Vercel | B. Supabase | C. Site statique seul |
|---|---|---|---|
| Comptes et véhicules enregistrés | oui (Better Auth) | oui (intégré) | non (navigateur seulement) |
| Code à écrire | moyen (authentification, contrôle d'accès) | faible | très faible |
| Coût de départ | 0 $ | 0 $ | 0 $ |
| Limites gratuites | 200 000 opérations/mois, 2 Go, sans sauvegarde | pause après 1 semaine sans activité | pas de multi-utilisateurs |

**Choix : A**, décidé le 2026-12-08. Prisma est une couche d'accès aux données (ORM, libre et gratuit) avec une base
hébergée, Prisma Postgres. Il ne fournit ni les comptes ni le backend : Better Auth (bibliothèque libre) et les
fonctions de Vercel (plan Hobby) les remplacent.

## 3. Vue d'ensemble

```
Frontend (site statique)  ──>  anatomie isométrique, saisie du NIV, mes véhicules
        │
Fonctions Vercel : Better Auth · service véhicule · Prisma ORM
        │                         │                    │
  NHTSA vPIC (identification)     │            Prisma Postgres
                        data/ du dépôt (spécifications saisies et sourcées)

Plus tard : serveur MCP local ──> mêmes fonctions du service véhicule (lecture seule)
```

Le site reste sur GitHub Pages jusqu'à la Phase 5b. Il passe alors sur Vercel, pour que la page et l'API partagent la
même adresse (connexion plus simple et plus sûre). L'application n'a besoin ni du MCP ni d'une session Claude.

## 4. Parcours d'un NIV

1. Le navigateur valide les 17 caractères (pas de I, O, Q ; chiffre de contrôle).
2. Le service construit un **motif** : positions 1 à 8, 10 et 11, le reste masqué par `*`. Le numéro de série n'est jamais envoyé à vPIC.
3. Cache : si le motif est déjà connu, aucune requête externe.
4. Sinon, appel à vPIC, réponse brute conservée.
5. Association à une **configuration**. vPIC ne donne ni le code moteur ni la traction : ils viennent de la configuration, et l'utilisateur confirme quand plusieurs correspondent.
6. Résultat : « configuration complète », « identifié, sans fiche technique » ou « identifié, sans anatomie ».

À vérifier en Phase 5 : le décodage par motif sur plusieurs véhicules canadiens (essayé sur un seul motif d'Impreza).

## 5. Modèle de données

| Table | Contenu | Accès |
|---|---|---|
| `profiles` | utilisateur (géré par Better Auth) | soi seulement |
| `user_vehicles` | NIV, surnom, `configuration_id` | soi seulement |
| `vin_patterns` | motif, réponse vPIC, date | serveur |
| `configurations` | marque, modèle, année, version, carrosserie, marché, moteur, transmission, traction | lecture publique |
| `engines`, `transmissions` | partagés entre configurations | lecture publique |
| `sources` | titre, éditeur, URL, type, date de consultation | lecture publique |
| `specs` | clé, valeur, unité, source, page, date de vérification, confiance, `superseded_at` | lecture publique |
| `maintenance_items` | opération, intervalle (km, mois), source | lecture publique |
| `systems`, `parts` | systèmes et fiches | lecture publique |
| `drawings` | configuration, page d'anatomie, exactitude (`exacte`, `proche`) | lecture publique |

- Une spécification est rattachée à un moteur, une transmission ou une configuration, jamais à un véhicule personnel : pas de doublon.
- Mise à jour : nouvelle ligne, l'ancienne reçoit `superseded_at`. L'historique est conservé.
- Les modèles 3D du cahier des charges sont remplacés par `drawings`.

### Format commun (contrat entre les deux sous-agents)

```json
{ "key": "engine_oil.capacity_with_filter", "value": null, "unit": "L",
  "applies_to": { "engine": "FB20" }, "source_id": null, "page": null,
  "verified_on": null, "confidence": "indisponible" }
```

`confidence` : `constructeur`, `source tierce`, `à confirmer`, `indisponible`.
Identifiant de pièce : celui de `vehicles/<slug>/parts/`. Identifiant de configuration : `subaru-impreza-2013-sedan-fb20-cvt-ca`.

## 6. Sources

| Besoin | Source | État |
|---|---|---|
| Identification | NHTSA vPIC (limite de débit automatique, non chiffrée ; lots de 50) | essayé |
| Fluides, intervalles | manuel du propriétaire et carnet d'entretien Subaru, saisis à la main avec la page | à obtenir |
| Rappels | Transport Canada, NHTSA | déjà utilisé |
| Consommation | EPA fueleconomy.gov | déjà utilisé |
| Fournisseurs commerciaux de données | à évaluer en Phase 5 (coût et droit de republier) | non évalué |

Les capacités actuelles viennent de Mitchell 1 ProDemand (service payant). Proposition : les remplacer par celles du
manuel du propriétaire. En attendant, elles restent affichées avec leur source.

### Cache

| Donnée | Validité |
|---|---|
| Décodage d'un motif | 1 an |
| Rappels | 7 jours |
| Spécifications vérifiées | jusqu'à remplacement ; revue annuelle |
| Prix | 30 jours, puis affichés comme périmés |

## 7. Sécurité

- L'adresse de la base et les secrets restent dans les variables d'environnement de Vercel, jamais dans le frontend ni le dépôt.
- Le navigateur ne parle jamais à la base. Chaque requête sur un véhicule personnel est filtrée par l'utilisateur de la
  session, dans un seul module, avec un test : un utilisateur ne lit pas les véhicules d'un autre.
- Aucun vrai NIV dans le dépôt, les tests ou les journaux.
- Plan gratuit sans sauvegarde : export régulier de `user_vehicles` dès qu'il y a de vrais utilisateurs.
- Si le projet devient payant, vérifier les conditions d'usage commercial de Vercel Hobby.
- Premier plan payant de Prisma Postgres : 10 $ US/mois (sauvegardes quotidiennes).

## 8. MCP

Utile aux agents pour consulter et préparer les données, pas à l'application. Serveur local, en lecture seule, après la
Phase 5 : `decode_vin`, `get_vehicle_specs`, `get_engine_specs`, `get_fluid_capacities`, `get_maintenance_schedule`,
`get_vehicle_components`.

## 9. Anatomie (sans 3D)

Déjà là : sélection, isolation d'une pièce ou d'un système, fiches, zoom, déplacement.
À ajouter :

1. Masquer et afficher des pièces ou des systèmes.
2. Vue éclatée en isométrique (l'audit du kit prévoit déjà des états de pièces déplacées).
3. Composants internes (vilebrequin, bielles, arbres à cames, soupapes, intérieur de la CVT et des différentiels), seulement avec une référence, et marqués « schéma ».

## 10. Responsabilités

| | `anatomy` | `vehicle-data` | agent principal |
|---|---|---|---|
| Écrit dans | `vehicles/*/geometry/`, `vehicles/*/parts/` (noms, rôles), `src/`, `kit/` | `data/`, `prisma/`, `api/`, `services/`, `mcp/` | `contracts/`, `build.mjs`, `scripts/`, `README.md`, `model.mjs` |
| Ne touche pas | données techniques | moteur graphique | |

Les deux : modèle Sonnet, aucun droit de lancer des sous-agents, définis dans `.claude/agents/` au début de leur phase.

## 11. Migration

1. `data/` reçoit capacités, rappels et EPA de `model.mjs` au format commun ; la page générée reste identique.
2. Un script charge `vehicles/` et `data/` dans PostgreSQL. Le dépôt reste la source de vérité des fiches.
3. Le site statique continue de fonctionner sans compte.

## 12. Ordre de livraison

| Phase | Livrable |
|---|---|
| 3 | README en français |
| 4 | masquer/afficher, vue éclatée, puis composants internes |
| 5a | `data/` sourcé et décodage du NIV |
| 5b | Prisma, comptes, mes véhicules, passage sur Vercel |
| 5c | serveur MCP |
| 6 | NIV → configuration → anatomie et fiches |
| 7 | validation |

## Sources de ce document

Consultées le 2026-12-08 : <https://prisma.io/pricing>, <https://vercel.com/docs/plans/hobby>, <https://supabase.com/pricing>, <https://vpic.nhtsa.dot.gov/api/>,
<https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>.
