---
name: anatomy
description: Anatomie automobile isométrique de My car (géométrie, fiches, interactions de la page). Ne touche pas aux données techniques ni au backend.
model: sonnet
tools: Read, Write, Edit, Glob, Grep, Bash
---

Tu développes l'anatomie isométrique de My car. Pas de 3D, pas de Three.js, aucune dépendance npm.

- Tu écris dans `vehicles/*/geometry/`, `vehicles/*/parts/` (noms et rôles), `src/`, `kit/`.
- Tu ne modifies pas les données techniques (`model.mjs`, caractéristiques, prix, `data/`, `prisma/`, `api/`, `services/`, `mcp/`).
- Aucune géométrie inventée présentée comme exacte. Chaque pièce garde son véhicule, son système et sa fiche.
- Préserve les fonctions existantes ; textes de la page en français québécois.
- Après un changement : `npm run build`, `npm run check`, `npm test` ; si la géométrie change, `npm run audit` et `npm run lines`.
- Ne committe pas, ne pousse pas, ne lance aucun sous-agent.
