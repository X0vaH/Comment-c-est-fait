# Véhicules : NIV, file d'attente et serveur MCP

Ces outils ne servent qu'aux créations de type véhicule. Ils lisent `data/`, dont les formats sont dans
[contracts/README.md](../contracts/README.md).

**Le NIV n'est jamais conservé ni affiché.** Seul son motif, sans le numéro de série, est envoyé à vPIC et gardé dans
`.cache/vin/` (ignoré par git).

## Identifier un véhicule

```sh
npm run vin
```

Le NIV est demandé au terminal. La réponse donne la configuration, ses caractéristiques sourcées et ses rappels. La page d'un
véhicule offre la même identification sous son anatomie.

## Ajouter un véhicule à dessiner

```sh
npm run add
```

Crée l'entrée « en préparation » de `creations/creations.json` et la configuration dans `data/configurations/`, puis ouvre
Claude Code, s'il est installé, pour la construction. La suite est dans
[creations/README.md](../creations/README.md#construire-un-véhicule-de-la-file).

Si vPIC ne donne pas tout, relancer avec ce qu'on sait vraiment :

```sh
npm run add -- --transmission CVT --drive AWD --body sedan --engine FB20 --market CA
```

## Serveur MCP

Serveur local (stdio), en lecture seule, pour interroger ces données depuis Claude Code :

```sh
claude mcp add le-bureau -- node /chemin/vers/le-bureau/mcp/server.mjs
```

| Outil | Réponse |
|---|---|
| `decode_vin` | Véhicule d'un NIV ou d'un motif, et configurations possibles |
| `get_vehicle_specs` | Toutes les spécifications et les rappels |
| `get_engine_specs` | Spécifications du moteur, hors entretien |
| `get_fluid_capacities` | Capacités et types de fluides |
| `get_maintenance_schedule` | Intervalles d'entretien |
| `get_vehicle_components` | Pièces dessinées, fiches et prix |

`MYCAR_VIN_CACHE` change le dossier du cache utilisé par le serveur.
