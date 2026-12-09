# Vérification par système — Subaru Impreza 2013 2.0i (GJ, FB20, CVT, AWD)

Quatre relectures (caisse + habitacle, moteur + admission + refroidissement, transmission + roues, suspension + freins + électricité) sur le commit 3ba8f90, 40 constats mineurs, aucun bloquant. Unités du dessin : 1 = 10 mm.

Statuts : **corrigé**, **corrigé (réduit)** quand la correction proposée a été ramenée à la plus proche version qui passe l'audit, **à confirmer** quand il faut une source qu'on n'a pas (rien n'est inventé), **écarté** avec la raison.

## Caisse et habitacle

| pièce | constat | correction | statut |
|---|---|---|---|
| seat (position) | Assise à 100 mm des pédales, siège trop avancé de ~25 cm | Sièges reculés de 160 mm (x0 28 → 12) : bord avant à ~240 mm des patins de pédale | corrigé |
| seat (hauteur) | Coussin à 160 mm du plancher, dossier court | Socle +16, coussin +16..+24 (~280 mm), dossier 500 mm, inclinaison gardée à 15,6° | corrigé |
| bench | Le commentaire dit « 60/40 » mais les moitiés sont égales | Commentaire corrigé : 60/40 sur la vraie voiture, dessinée en deux moitiés égales. Une assise qui passe au-dessus du tunnel toucherait l'arbre de transmission (z 37-40 sous la banquette) | corrigé (commentaire) |
| firewall + pedal | Tablier coupé à 53,6 : servofrein et pédales sans appui au-dessus | Partie haute du tablier (y 22..46, jusqu'à z 72) derrière le servofrein et les pédales. Le reste reste coupé pour garder les pédales et la colonne visibles | corrigé (réduit) |
| spare | Ø 430 mm au lieu de 606 (T125/80D16) | Ø 560 mm, centre x −181,4. Ø 590 proposé touchait la barre stabilisatrice arrière (x −152) et le bouclier. −8 %, dans la tolérance | corrigé (réduit) |
| radsup | Pas de traverse basse, radiateur sans appui en bas, jeu de 40 mm avec les montants | Montants bas (y ±38..42, z 26..52) contre les longerons et les réservoirs du radiateur, traverse basse z 26..30 sous le radiateur. La traverse proposée à z 42..46 traversait le radiateur | corrigé |
| rail (vis) | Vis x 190 et 205 cachées sous la batterie et le support | Vis placées dans les zones libres de chaque côté (gauche 110/120/170, droit 105/122/186). Les positions proposées tombaient sous l'ABS et la boîte à air | corrigé |
| crossR | Section trop mince, au-dessus de l'axe de roue | Épaissir vers le bas traverserait les demi-arbres arrière et leurs soufflets (z 28,4..34,8) | écarté |
| crossF | EN « Front crossmember » | EN → « Front subframe ». Les longerons de berceau, optionnels, ne sont pas ajoutés. Plaque amincie à z 18..21 pour laisser passer l'échappement relevé | corrigé |
| apron | Passages de roue trop courts, EN bancal | Avant x 119..147 (+70 mm, bloqué par l'ABS devant et le câble de batterie derrière), arrière x −148..−108 (400 mm). EN → « Wheelhouse (inner fender apron) » | corrigé (réduit) |
| belt3 | Enrouleur trop petit, au ras du plancher | 80 × 60 × 110 mm, contre le bas de caisse | corrigé |
| beam (nom) | « planche de bord » (France) | « Traverse de tableau de bord » (aussi dans la description de la figure) | corrigé |
| pedal (nom) | « Pédalier / Pedal box » | « Ensemble de pédales / Pedal assembly » | corrigé |
| trunk | Ouverture de 450 mm entre le coffre et la remontée | Ouverture gardée exprès pour montrer le pont arrière. Le coffre est seulement prolongé jusqu'à la traverse arrière (x −150) pour porter la roue de secours plus grande | écarté (ouverture voulue) |

## Moteur, admission et refroidissement

| pièce | constat | correction | statut |
|---|---|---|---|
| runner | 3 tubulures qui ne tombent sur aucun cylindre | 2 tubulures, sur les cylindres 1 et 3 de la culasse éloignée, à côté des bobines (y −22,7, Ø 32 mm). Collecteur élargi jusqu'à y −20,5 | corrigé |
| header + pipe | Échappement à 80-100 mm du sol (garde au sol 150 mm) | Collecteur relevé (z 12,3..20,5), ligne à EXZ 14,7 : bas du tuyau à 125 mm (−17 %). Plus haut, le tuyau traverserait le berceau avant ; les tubulures ne peuvent pas monter (carter d'huile à z 30). Catalyseur déplacé devant le berceau, sonde en amont | corrigé (réduit) |
| oilf | Filtre dessiné sur le dessus avant du bloc ; le relecteur le place en bas à droite | Plusieurs guides d'entretien des moteurs FB le placent en haut à l'avant. Il faut le manuel d'atelier pour trancher | à confirmer |
| rad | Bas du radiateur sans appui, jeu latéral de 40 mm | Réglé avec radsup (traverse basse + montants bas) | corrigé |
| hose | Durites haute et basse toutes deux à mi-hauteur | Haute sur le réservoir à z 64, basse à z 34 | corrigé |
| tank | Réservoir sans durite, en porte-à-faux | Posé sur le longeron (y −52..−44) + boyau de trop-plein vers le réservoir du radiateur | corrigé |
| airbox | 80 mm en porte-à-faux hors du longeron | Décalée à y −54..−41, conduit raccourci | corrigé |
| noms | Termes de France | Support de moteur (silentbloc) ; Corps de papillon ; Capteur d'oxygène (sonde lambda) ; Boyaux de liquide de refroidissement (durites) ; Réservoir d'expansion du liquide de refroidissement | corrigé |
| fan | Deux ventilateurs ; un seul selon certains catalogues | Source incertaine, dessin inchangé | à confirmer |
| tip | Sortie d'échappement à droite (y −30) | Côté non confirmé, dessin inchangé | à confirmer |

## Transmission et roues

| pièce | constat | correction | statut |
|---|---|---|---|
| hub (écrous) | Écrous cachés sous le capuchon, entraxe 84 mm | Rayon 5,0 (5 × 100 mm), capuchon peint avant les écrous : visibles | corrigé |
| knuckle (nom AR) | Le porte-moyeu arrière s'appelait « Steering knuckle » | Nouvel id `knuckleR` : « Fusée arrière (porte-moyeu) / Rear knuckle (hub carrier) ». Avant : « Fusée avant (porte-moyeu) / Steering knuckle » | corrigé |
| knuckle (taille) | Bas à 236 mm, bloc trop petit | Bas à 170 mm (z 17) avant et arrière. Avant large de 100 mm (x −4..+6) : à ±6, la biellette de direction gênait la barre stabilisatrice à l'écran. Bras inférieur avant arrêté contre la face intérieure de la fusée | corrigé (réduit) |
| CRANK_Z | Axe vilebrequin/CVT à 500 mm (réel 330-380) | Il faudrait déplacer tout le groupe motopropulseur (bloc, accessoires, CVT, arbre, échappement) : hors de cette passe | écarté (cascade) |
| bearing | Palier central : arbre en 2 pièces non confirmé sur la 2.0i CVT | Dessin inchangé | à confirmer |
| noms | cvt, ujoint | « Transmission CVT Lineartronic » ; « Joint universel (cardan) » | corrigé |

## Suspension, freins et électricité

| pièce | constat | correction | statut |
|---|---|---|---|
| battery | Trop petite, plateau en porte-à-faux | 230 × 125 × 225 mm sur plateau, console sous le bord extérieur contre le longeron. Câble relevé à z 84 | corrigé |
| fuse | 2 cm sur 10 posés sur le longeron | Posée sur le longeron (y 42..51,5, pour garder le départ du faisceau) | corrigé |
| filler | Goulotte verticale qui finit au milieu de la caisse | Monte puis part en biais vers le flanc (y 72, z 74), bouchon dans l'axe. Côté de la trappe non vérifié | corrigé |
| line | Conduite qui s'arrête à 370 mm de l'essieu, posée en l'air | Conduite posée au ras du bas de caisse (z 33). Nouvelle conduite `brake3` du raccord à la fusée arrière droite, en dedans du pneu. Flexibles avant non ajoutés (le dessin reste un schéma) | corrigé (réduit) |
| master | Corps Ø 60 mm | Ø 44 mm, réservoir abaissé pour rester posé | corrigé |
| booster | Rien derrière au-dessus du tablier coupé | Réglé avec firewall (partie haute) | corrigé |
| strut / spring | Ressort de 176 mm empilé sur le corps ; `spring` au registre mais jamais dessiné | Coupelle basse à z 50, ressort de 256 mm autour du corps. L'entrée `spring` est retirée du registre : la jambe s'appelle déjà « … et ressort » | corrigé |
| shock (ressort AR) | Ressort de 140 mm | Coupelle à z 52, ressort de 180 mm | corrigé |
| lower (AR) | Bras de 120 mm | Il faudrait rapprocher crossR de l'axe : cela le détache des longerons et le fait croiser les demi-arbres | écarté (cascade) |
| upper (AR) | Bras de 65 mm, nom lourd | Nom → « Bras supérieur arrière / Rear upper control arm ». Longueur inchangée (même raison que lower) | corrigé (nom) / écarté (longueur) |
| swayF | Paliers à peine en contact avec le berceau | Paliers y 41..45 : appuyés contre la patte du berceau et sous le longeron. Barres toujours visibles | corrigé |
| knuckle (nom) | « Porte-moyeu » → « Fusée » au Québec | Voir transmission et roues | corrigé |
| strut (nom) | « Jambe MacPherson » | « Jambe de force MacPherson et ressort » | corrigé |
| fuelL | 55 L contre ~60 L annoncés par une fiche | Fiche Mitchell 1 ProDemand : 54,88 L (14,5 gal US) ; le réservoir dessiné (~54 L) est cohérent, géométrie inchangée | confirmé : 54,88 L, Mitchell 1 |
| swayF / swayR (Ø) | 19 / 15 mm, pas de fiche Subaru | Inchangé | à confirmer |

## Résultat

`npm run audit` : `audit passed` en sombre et en clair (30 tubes, 261 solides, 421 éléments). `npm run lines` : `line ends: 0 of 986 ends on 172 lines float`, console propre, dans les deux thèmes.

## Lot 1 — Entretien et usure (2026-12-08)

26 pièces ajoutées (93 → 119), toutes **schématiques** : aucune référence propre à la 2.0i canadienne n'est dans le dépôt, ni pour la forme ni pour l'emplacement. Aucune fiche ne porte de prix (`shops: null`) ; la page affiche pour elles « Aucun magasin répertorié pour cette pièce ».

### Absentes du lot 1

| pièce | raison |
|---|---|
| plaquettes arrière, mâchoires et tambours | disques ou tambours à vérifier sur la voiture ; le dessin des disques et étriers arrière existants reste à confirmer lui aussi |
| tendeur de courroie | aucune source ; la seule mention est la ligne « Tendeur automatique » de la fiche `belt`, elle-même non sourcée |
| filtre ou crépine à essence | aucune source dans le dépôt |

### À confirmer

| pièce | point à confirmer |
|---|---|
| plug | Position sur le côté extérieur des culasses, alors que les bobines déjà dessinées sont sur le dessus de la culasse éloignée ; type, écartement et intervalle (manuel). L'isolation montre les deux bougies d'un côté |
| pad | Forme des plaquettes avant et référence selon la version |
| bhose, line | Points d'attache des flexibles ; tracé de la conduite arrière gauche ajoutée ; l'avant n'a pas de conduite rigide dessinée jusqu'au flexible |
| handb, hbcable | Côté du levier, tracé des câbles, type de frein à main (lié à la question disques ou tambours) |
| wss | Emplacement des capteurs et des fils |
| pcv | Emplacement de la soupape et trajet du boyau |
| wpump, tstat | Emplacement et entraînement de la pompe ; le thermostat n'est pas relié au boyau inférieur dessiné |
| vcg | Un seul joint dessiné (l'autre culasse est coupée) |
| dplug, drainC, drainF, drainR | Emplacement et orientation de chaque bouchon |
| airf, cabinf | Forme et emplacement des filtres ; le boîtier de ventilation n'est pas dessiné |
| radcap | Présence d'un bouchon sur le radiateur et son côté ; la fiche `tank` mentionne aussi un bouchon sous pression |
| washer, washp | Côté et emplacement du réservoir ; capacité indisponible |
| balljt, bush, wbear, bumpstop | Formes et emplacements ; seules les bagues des barres stabilisatrices et des bras inférieurs avant sont dessinées |
| swlink | Les biellettes avant vont au bras inférieur dans le dessin, alors que la fiche `swayF` dit « aux jambes de force » |

### Pièces existantes touchées

Reprises sous leur propre identifiant : la rotule extérieure de `tie` (`tieend`), les biellettes de `swayF` et `swayR` (`swlink`), leurs paliers (`bush`) et les soufflets de crémaillère, jusque-là classés avec les joints homocinétiques de `boot` (`rboot`). Retouchées pour laisser voir les nouvelles pièces : `airbox` (deux moitiés), `cam` (aminci pour le joint), `hub` (raccourci pour le roulement), tiges et ressorts avant de `strut` et `shock` (butées), `brake3` (raccord du flexible).

## Liens de magasin des 55 pièces ajoutées (2026-12-08)

Liens de recherche seulement : aucun prix, numéro de pièce ni page produit. Vérifiés dans le navigateur le 2026-12-08.
Un résultat « pertinent » est la pièce elle-même ; un résultat « voisin » est un joint, un liquide ou une pièce adjacente.

### Canadian Tire (55 recherches lues)

- Pertinent (15) : `airf`, `pad`, `bhose`, `wss`, `cabinf`, `wpump`, `tstat`, `radcap`, `washp`, `plug`, `vcg`, `dplug`, `balljt`, `bush`, `wbear`.
- Voisin seulement (9) : `plenum`, `runner`, `radsup`, `head`, `tieend`, `swlink`, `cvt`, `bumpstop`, `washer`.
- Rien de pertinent (31) : `airbox`, `snorkel`, `crossF`, `crossR`, `bumperF`, `bumperR`, `crash`, `handb`, `hbcable`, `wheelS`, `seat`, `bench`, `beam`, `pedal`, `belt3`, `bell`, `transfer`, `diffF`, `shaft`, `ujoint`, `diffR`, `drainC`, `drainF`, `drainR`, `ecu`, `harness`, `block`, `piston`, `pcv`, `column`, `rboot`.
- Requêtes raccourcies (la requête complète ne donnait aucun résultat) : `cvt` → « transmission CVT » (liquides), `washer` → « réservoir de lave-glace » (liquides).
- Pour les autres, la requête sans le véhicule a été essayée au besoin et ne donnait rien de mieux ; la requête avec le véhicule est conservée.

### PA Super

La recherche en ligne de PA Super donne surtout des accessoires, des produits d'entretien, des connecteurs électriques et des pièces de modèles réduits : aucune recherche lue n'a montré la pièce voulue. Les requêtes avec le véhicule sont conservées.
Le site a ensuite répondu « 503 Service Temporarily Unavailable » et la vérification s'est arrêtée là. Non vérifiés : `bumperR`, `handb`, `wss`, `beam`, `ujoint`, `drainC`, `plug`.

### NAPA

Page d'accueil seulement (voir `creations/impreza-2013/parts/README.md`), non vérifiée.

## Produits Canadian Tire ajustés à la voiture (2026-12-08)

30 fiches portent un produit dont la page affichait « CONFIRMÉ » pour une 2013 Subaru Impreza (CAN, Base, FB20, berline). Retirés : le prix de `swayF` (c'était une biellette, déplacée sur `swlink`) et celui de `tire` (« PAS CONVENABLE »).

À confirmer : dimension réelle des pneus (le site refuse 205/55 R16 pour la version Base) et démarreur selon la transmission (non demandée par le site; aucun prix enregistré).
