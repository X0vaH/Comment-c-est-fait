# My car — anatomie interactive d'une Subaru Impreza 2013 2.0i

Date : 2026-12-07 · Auteur : Alex Héroux (avec Claude)

## Intention

Alex cherche un stage. Ce projet sert de vitrine dans son portfolio (https://x0vah.github.io/) : un châssis roulant isométrique, interactif, d'une Impreza 2013 berline, dont chaque pièce est nommée en français et en anglais. Il doit être public sur GitHub (repo « My car »), visible en démo, et utile : un clic sur une pièce montre la pièce seule, ce qu'elle fait, et où l'acheter avec le prix.

## Objectifs

1. Remettre les barres stabilisatrices avant et arrière ; `audit passed` et `line ends: 0` dans les deux thèmes.
2. Vérifier chaque système par sous-agents (position, contact, nom FR/EN, réalisme) et corriger.
3. Réorganiser le code : un module de géométrie par système, les données de pièces séparées en JSON.
4. Fiche pièce : clic → pièce isolée et agrandie, panneau avec nom FR/EN, système, rôle dans le véhicule, caractéristiques, et trois magasins (NAPA, PA Super, Canadian Tire) avec prix daté et lien.
5. Publier un repo public `My-car` (GitHub Pages actif, démo à https://x0vah.github.io/My-car/).
6. Ajouter une carte de projet au portfolio x0vah.github.io (capture, lien démo, lien repo).

## Non-objectifs

- Prix en direct (impossible depuis une page statique : pas d'API publique, CORS).
- Panier, comptes, ou vente.
- Version 3D / WebGL.

## Anti-objectifs (échec même si « ça marche »)

- Un prix inventé ou un lien qui ne mène pas au bon magasin.
- Un audit corrigé par biais de clé, liste `allow` ou forme de remplacement.
- Une publication sur GitHub ou sur le portfolio qu'Alex n'a pas vue.

## Contraintes

- Page HTML autonome, sans framework, construite par Node (`kit/` de la compétence anatomy).
- Unités 1 = 10 mm, x vers l'avant, y vers la gauche, z vers le haut ; caméra azimut 58°, élévation 38°.
- L'audit (`kit/audit.mjs`) doit passer : support, profondeur, dégagements, extrémités, plis, encombrement, formes de remplacement.
- Pas de `gh` installé : création du repo via le navigateur intégré (session GitHub d'Alex) ou installation de `gh` avec son accord ; push par git (Git Credential Manager présent).

## Approches considérées

- A. Un seul `build.mjs` (~900 lignes) : simple, mais impossible à partager entre sous-agents. Écarté.
- **B. Un module par système + données JSON (choisi par Alex).**
- C. React/Next : trop lourd pour une page statique sur Pages. Écarté.

## Conception

### Arborescence

```
build.mjs                 assemble (~80 lignes) : ctx, systèmes, settle, rendu, audit
model.mjs                 vérité chiffrée (CAR, ENGINE, DRIVE, TIRE, drive(), pinOf())
src/ctx.mjs               projection P, recorder R, helpers put/box/cylV/turned/disc/ring/prism/rod/ball/route/coilV, constantes d'implantation (FA, RA, TF, WZ…)
src/geometry/caisse.mjs | moteur.mjs | admission.mjs | refroidissement.mjs | transmission.mjs
             suspension.mjs | freins.mjs | roues.mjs | electricite.mjs | habitacle.mjs
             chacun : export function build(ctx) { … }
src/parts/<système>.json  { id: { fr, en, role_fr, role_en, specs: [..], shops: { napa, pasuper, canadiantire } } }
src/page/live.js, page.css, sheet.js (fiche pièce)
kit/, scripts/            outils de la compétence anatomy (inchangés)
scripts/check-parts.mjs   valide les JSON (chaque pièce dessinée a une fiche complète)
docs/index.html           page publiée (thème clair) + docs/dark.html
package.json              npm run build | audit | lines | check
```

Ordre de construction : `caisse, moteur, admission, refroidissement, transmission, roues, suspension, freins, electricite, habitacle` (identique à l'actuel pour garder les mêmes noms d'éléments).

### Fiche pièce

- Clic sur une pièce (ou bouton de légende) : la `.car` passe en mode isolé ; seuls les éléments `data-p` de la pièce restent visibles (les autres `display:none`), le `viewBox` du SVG s'anime vers la boîte englobante de la pièce (marge 15 %).
- Panneau latéral (sous la figure sur mobile) : nom FR / EN, système, rôle (2–3 phrases), caractéristiques (liste), tableau des trois magasins : nom, prix (CAD), « relevé le AAAA-MM-JJ », bouton « Voir chez … » (nouvel onglet, `rel="noopener"`).
- Échap, bouton « Retour » ou clic sur le fond : retour à la voiture entière. Le survol garde le comportement actuel.
- Pièce sans prix trouvé : « prix non trouvé » + lien vers la recherche du magasin pour ce terme.

### Données de prix

- Relevées par sous-agents (un par système), date du relevé stockée par prix.
- Lien vers la fiche produit compatible Impreza 2013 2.0 si trouvée, sinon page de recherche.
- Pièces non vendues au détail (plancher, longerons…) : `shops: null` et mention « pièce de carrosserie, non vendue en magasin ».

### Publication

- Repo `My-car` public, branche `main`, Pages depuis `/docs`. README : capture, démo, commandes, structure.
- Portfolio : cloner `X0vaH/x0vah.github.io`, ajouter une carte dans le style existant ; montrer le diff à Alex avant le push.

## Décisions prises par Claude (à vérifier par Alex)

- Source de vérité : le `build.mjs` actuel (audit passé). Les barres stabilisatrices sont redessinées comme routes rigides ; l'ancienne version de référence est `shots/build-v1.mjs`.
- Une « pièce » = un identifiant de la légende (`data-p`, ~90). Une roue complète, un ressort ou un étrier forment une seule fiche ; l'isolation montre tous les éléments de cet identifiant.
- Prix : relevés par sous-agents avec l'outil de lecture web ; prix affiché en ligne au Québec (sans magasin précis), ajustement Impreza 2013 2.0i CVT quand le site le permet. Site bloqué ou pièce introuvable → « prix non trouvé » + lien de recherche, résultat accepté.
- Thèmes : deux fichiers (`docs/index.html` clair, `docs/dark.html` sombre) avec un lien entre les deux ; l'audit et les lignes passent sur les deux.
- GitHub : si Alex n'est pas connecté dans le navigateur intégré, il se connecte lui-même ; rien n'est publié sans qu'il l'ait vu.

## Laissé au constructeur

- Les helpers exacts de `ctx`, le détail du zoom (durée d'animation), le style du panneau dans la palette existante.
