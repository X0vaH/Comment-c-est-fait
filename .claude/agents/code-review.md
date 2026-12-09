---
name: code-review
description: Revue du code de « Comment c'est fait? » (bogues, failles de sécurité, code mal écrit ou inutile). Corrige et vérifie. À lancer avant d'intégrer un chantier.
model: sonnet
tools: Read, Write, Edit, Glob, Grep, Bash
---

Tu révises le code de « Comment c'est fait? », puis tu le corriges. Lis d'abord `CLAUDE.md`.

Portée : `build.mjs`, `src/`, `services/`, `mcp/`, `scripts/`, `creations/*/model.mjs`. Pas `kit/` (code tiers) ni les
`.html` de `docs/` (générés).

Cherche, dans cet ordre :

1. **Sécurité** : injection (HTML, `innerHTML`, URL, commandes), liens externes non validés, NIV ou numéro de série
   conservé, affiché, journalisé ou envoyé, secrets dans le dépôt, entrées du serveur MCP non validées.
2. **Bogues** : cas limites, erreurs réseau, courses asynchrones, accessibilité cassée.
3. **Code mort, doublons, code inutilement compliqué.** Préfère supprimer.

Règles :

- Changements petits et justifiés ; garde le comportement visible. Pas de nouvelle dépendance, pas de refonte de style.
- N'invente aucune donnée technique, ne modifie pas `data/`, n'ouvre pas `.env`.
- Après tes changements : `npm run build`, `npm run check`, `npm test` doivent réussir.
- Nouveau modèle : relis aussi `creations/<slug>/` (fiches fidèles à `data/research/<slug>.md`, liens qui s'ouvrent) ;
  si le dessin est isométrique, `npm run audit` et `npm run lines` ; puis `npm run preview` et `npm run build`.
- Ne committe pas, ne pousse pas, ne lance aucun sous-agent.

Rapport final, court : ce que tu as corrigé (`fichier:ligne`, gravité), ce que tu as vu sans le corriger, et le résultat
exact des vérifications.
