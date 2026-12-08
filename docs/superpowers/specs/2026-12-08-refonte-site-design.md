# Refonte de la page : navigation, légende, recherche, magasins, ampoules

Date : 2026-12-08. À faire avant de pousser le lot 1 des pièces d'entretien.

## But

Rendre le site plus soigné et plus rapide à utiliser : trouver une pièce sans défiler, voir où l'acheter, et voir les
ampoules de la voiture. Le propriétaire est le seul utilisateur et travaille chez Canadian Tire.

## Approches pour la légende

| | Panneau latéral | Accordéon sous la figure |
|---|---|---|
| Pour | liste et dessin visibles ensemble, recherche toujours à portée | le dessin garde toute sa largeur |
| Contre | dessin un peu moins large | il faut défiler entre la liste et la figure |

**Choix du propriétaire : panneau latéral.**

## Ce qui change

### Barre de navigation (toutes les pages)
« My car », Mes véhicules, Anatomie, Spécifications (ancre vers les tableaux), bascule de thème. Elle remplace les
liens épars actuels (`.sb-theme`, `.mv-theme`). Sur la galerie : Mes véhicules et le thème.

### Panneau latéral (remplace la légende)
- À gauche de la figure : champ de recherche, puis les systèmes **repliés** avec leur nombre de pièces.
- On garde : isoler une pièce ou une catégorie, les yeux pour masquer, le survol qui met la pièce en évidence.
- Sous 900 px : tiroir ouvert par un bouton « Pièces » ; il se ferme quand on choisit une pièce.

### Recherche
Par nom français ou anglais, sans tenir compte des accents ni des majuscules. Filtre la liste à la frappe. Flèches pour
se déplacer, Entrée isole la pièce et ouvre sa fiche, Échap efface. La touche « / » amène au champ. Sans résultat :
« Aucune pièce ».

### Fiche
La description anglaise n'est plus affichée (pièces et catégories). Les noms restent FR et EN. `role_en` reste dans les
JSON.

### Magasins
- Toute pièce vendue reçoit les trois liens (Canadian Tire, PA Super, NAPA), selon le format actuel.
- Restent « non vendues » : plancher, bas de caisse, longeron, tourelle, passage de roue, tablier, plancher de coffre.
  Support de radiateur, berceaux, poutres de pare-chocs et absorbeur reçoivent des liens.
- Canadian Tire et PA Super : liens de recherche, chacun ouvert une fois dans le navigateur. Sans résultat, la requête
  est raccourcie.
- NAPA : page d'accueil seulement (vérification anti-robot, non contournée). Le bouton dit « Ouvrir NAPA » et les
  termes à chercher sont affichés.
- Aucun prix ni URL de produit nouveau : « Prix non relevé ». Les 7 prix existants restent.

### Ampoules
- Nouveau système « Éclairage / Lighting », nouveau module `geometry/eclairage.mjs` ajouté **à la fin** de `GEOMETRY`.
- Boîtiers de phares et de feux arrière schématiques, ouverts pour laisser voir les ampoules.
- Ampoules : croisement, route, clignotants avant et arrière, position, feu arrière et frein, recul, troisième frein,
  plaque, plafonnier, coffre. Les antibrouillards ne sont pas dessinés (présence non confirmée).
- Chercher le manuel du propriétaire 2013. Un code d'ampoule n'est inscrit que s'il y est lu, avec la source et la
  variante ; sinon « Code : indisponible, voir le manuel ». La présence et le nombre sont alors notés « à confirmer »
  dans `docs/verification.md`.

### Design
La direction visuelle vient du skill `frontend-design` : typographie, barre, panneau, fiche, galerie. Les couleurs de la
figure et le moteur `kit/` ne changent pas.

## Contraintes
Page autonome, sans dépendance, sans police ni ressource chargée d'un autre site. Deux thèmes, mobile, clavier,
`prefers-reduced-motion`. Texte inséré avec `textContent`, liens validés par `safeUrl`.

## Hors du travail
Panneaux de carrosserie, lots 2 à 5, relevé de nouveaux prix, composants internes.

## Fini quand
`npm run build`, `check`, `test`, `audit` et `lines` passent ; la recherche et le tiroir ont leurs tests ; le rendu est
vérifié en clair, sombre et étroit ; `CLAUDE.md`, `README.md` et `docs/inventaire-impreza.md` sont à jour ; le
propriétaire valide. Rien n'est poussé sans son accord.
