---
paths:
  - "creations/*/parts/**"
  - "creations/*/model.mjs"
---

- Format des fiches et règles des prix : `creations/impreza-2013/parts/README.md`.
- Ne pas modifier les identifiants ni `_order.json`.
- Les quantités de fluides viennent de `CAPACITIES` dans `model.mjs` ; les fiches les reprennent mot pour mot
  (`npm run check` le vérifie).
- Toute valeur nouvelle note sa source et sa date de vérification dans `model.mjs`.
