# Formats communs

Possédés par l'agent principal. Les deux sous-agents les respectent.

## Configuration (`data/configurations/<id>.json`)

```json
{ "id": "subaru-impreza-2013-sedan-fb20-cvt-ca", "make": "Subaru", "model": "Impreza", "year": 2013,
  "trim": null, "body": "sedan", "market": "CA", "engine": "FB20", "displacement_l": 2.0,
  "transmission": "CVT", "drive": "AWD", "drawing": "impreza-2013" }
```

`drawing` : slug de `vehicles/`, ou `null` si le véhicule n'est pas dessiné. Un champ inconnu vaut `null` (véhicule de
la file). `user_provided` (facultatif) : champs précisés par le propriétaire parce que vPIC ne les donne pas.

Dans `vehicles/vehicles.json`, un véhicule ajouté par `npm run add` porte `configuration` : l'`id` de sa configuration.
Aucun NIV, motif ni numéro de série dans ces fichiers.

## Source (`data/sources.json`, indexé par identifiant)

```json
{ "title": "", "publisher": "", "url": null, "type": "constructeur | gouvernement | tierce", "consulted_on": "AAAA-MM-JJ" }
```

## Spécification (`data/specs/<configuration>.json`, liste)

```json
{ "key": "engine_oil.capacity_with_filter", "value": null, "unit": "L",
  "applies_to": { "engine": "FB20" }, "source_id": null, "page": null,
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
