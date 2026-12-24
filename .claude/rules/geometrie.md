---
paths:
  - "creations/*/geometry/**"
  - "src/ctx.mjs"
---

- L'échelle est propre à chaque création (Impreza : 1 unité = 10 mm), voir son `SOURCES.md` ; x vers l'avant, y vers la gauche, z vers le haut.
- Dessiner avec les outils de `ctx` : chaque élément enregistre sa forme réelle, utilisée par l'audit.
- Ne pas changer l'ordre de `GEOMETRY` (il fixe les noms des éléments).
- Une pièce dessinée a une fiche, et l'inverse.
- Après un changement : `npm run audit` (0 problème) et `npm run lines`.
- Les points non confirmés sont notés dans `creations/<slug>/SOURCES.md` (Impreza : `verification.md`).
