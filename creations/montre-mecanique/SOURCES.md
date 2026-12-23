# Sources : montre à remontage manuel, mouvement ETA 6497-1

Toutes les valeurs, les adresses et les niveaux de confiance sont dans
[data/research/montre-mecanique.md](../../data/research/montre-mecanique.md) (pages consultées le 2026-12-23). Une valeur
absente de la recherche est « indisponible » dans les fiches. L'habillage est générique, sans marque ni logo.

**Disposition en plan schématique, dentures à vérifier.** Ce dessin n'est pas un plan du mouvement.

## Sources principales

| Sujet | Références de la recherche | Confiance |
|---|---|---|
| Identité, dimensions, fréquence, réserve de marche, angle de levée, liste des pièces et vis | ETA (E1 à E4) | confirmée |
| Faces et rôles des pièces | Worn & Wound, Ciechanowski, Case & Caliber (S1, S2, S7) | à vérifier |
| Dentures du rouage et de la minuterie, sens de rotation | S10, S11, S12 | à vérifier |
| Petite seconde à 9 h, couronne à 3 h | S3 à S5, E1 | à vérifier |

## Choix de dessin (ce ne sont pas des données)

- Échelle : 1 unité = 0,2 mm. La montre est debout, cadran vers le regard, 12 h en haut, 3 h (couronne) à droite.
- Vue éclatée par couches ; les écarts entre couches ne représentent rien. L'ordre suit la face (cadran ou ponts),
  sauf les pièces soulevées pour rester visibles : rochet, roue de couronne, cliquet et leurs vis (au-dessus des ponts),
  raquettes, porte-piton et amortisseur supérieur (sous le pont de balancier), couvercle du barillet.
- Entraxes calculés pour fermer les engrènements : modules 0,155 (barillet), 0,125 (centre-moyenne), 0,115
  (moyenne-seconde), 0,10 (seconde-échappement), 0,15 (chaussée-minuterie).
- Rayons de la roue d'échappement (2,5 mm) et du balancier (4,8 mm), rayon de la cheville, débattement de l'ancre.
- Animation : amplitude du balancier de 270°. La pose dessinée est à mi-levée, ancre au centre.
- Heure affichée : 10 h 08 min 34 s au départ, puis calculée par le rouage. En temps accéléré, l'échappement et le
  balancier restent montrés à leur vitesse réelle : seuls les autres mobiles suivent l'accélération.
- Repères orange des deux axes (centre et seconde) : ils relient les pièces écartées, ce ne sont pas des pièces.
- Renvois de 20 dents (nombre schématique) : ils tournent avec la roue de minuterie, avec laquelle ils engrènent.
- Le ressort de barillet tourne en bloc avec le tambour ; en vrai, il se déroule.
- Le spiral tourne en bloc ; en vrai son extrémité extérieure est fixe et il se resserre puis s'ouvre.
- Nombre de spires, de bras et de rayons, formes des ponts, des leviers et du boîtier, couleurs.
- Les rubis ne sont pas numérotés et leur répartition n'est pas celle du vrai mouvement (indisponible).
- Aucun stop-seconde (contradiction entre les sources, aucune pièce de stop dans la liste d'ETA).

## Audit du dessin

En vue éclatée, les pièces ne se touchent pas : le contrôle « support » (chaque pièce repose sur une autre) ne s'applique
pas à cette création. Exemption acceptée par le propriétaire le 2026-12-22, posée à la fin de `geometry/ponts.mjs`.
