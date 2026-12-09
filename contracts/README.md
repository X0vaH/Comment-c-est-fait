# Formats communs

Possédés par l'agent principal. Les deux sous-agents les respectent.

## Configuration (`data/configurations/<id>.json`)

```json
{ "id": "marque-modele-2020-sedan-moteur-cvt-ca", "make": "Marque", "model": "Modèle", "year": 2020,
  "trim": null, "body": "sedan", "market": "CA", "engine": "CODE", "displacement_l": 2.0,
  "transmission": "CVT", "drive": "AWD", "drawing": "<slug>" }
```

`drawing` : slug de `creations/`, ou `null` si le véhicule n'est pas dessiné. Un champ inconnu vaut `null` (véhicule de
la file). `user_provided` (facultatif) : champs précisés par le propriétaire parce que vPIC ne les donne pas.

Dans `creations/creations.json`, un véhicule ajouté par `npm run add` porte `configuration` : l'`id` de sa configuration.
Aucun NIV, motif ni numéro de série dans ces fichiers.

## Source (`data/sources.json`, indexé par identifiant)

```json
{ "title": "", "publisher": "", "url": null, "type": "constructeur | gouvernement | tierce", "consulted_on": "AAAA-MM-JJ" }
```

## Spécification (`data/specs/<configuration>.json`, liste)

```json
{ "key": "engine_oil.capacity_with_filter", "value": null, "unit": "L",
  "applies_to": { "engine": "CODE" }, "source_id": null, "page": null,
  "verified_on": null, "confidence": "indisponible" }
```

`confidence` : `constructeur`, `source tierce`, `à confirmer`, `indisponible`.
Une valeur non nulle exige `source_id` et `verified_on`.

## Résultat d'identification

```json
{ "pattern": "JF1GJAA6*DH", "decoded": { "make": "", "model": "", "year": 0 },
  "status": "complete | no_specs | no_drawing | unknown", "candidates": ["<id de configuration>"] }
```

Plusieurs `candidates` : l'utilisateur confirme.
