---
paths:
  - "creations/*/geometry/**"
  - "src/ctx.mjs"
---

- 1 unité = 10 mm ; x vers l'avant, y vers la gauche, z vers le haut.
- Dessiner avec les outils de `ctx` : chaque élément enregistre sa forme réelle, utilisée par l'audit.
- Ne pas changer l'ordre de `GEOMETRY` (il fixe les noms des éléments).
- Une pièce dessinée a une fiche, et l'inverse.
- Après un changement : `npm run audit` (0 problème) et `npm run lines`.
- Les points non confirmés sont notés dans `docs/verification.md`.
