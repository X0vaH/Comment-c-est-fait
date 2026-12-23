# Recherche : montre mécanique à remontage manuel, mouvement ETA 6497-1 (`montre-mecanique`, type `montre`)

Date de consultation de toutes les sources : **2026-12-23**.
Confiance : `confirmée` = document officiel d'ETA ouvert et lu (parfois sur une copie hébergée ailleurs) ; `à vérifier` = source secondaire,
calcul, ou mécanique générale ; `indisponible` = introuvable ou illisible.
Les références entre crochets renvoient à la section 9.

**Limites de la lecture :**
- Les pages et PDF ont été lus par un outil qui les résume : aucune citation n'est mot à mot.
- **Les dessins des PDF n'ont pas pu être vus.** Aucune disposition en plan, forme de pont ou de roue ne vient d'un dessin.
- Le réseau a refusé curl ; lecture par l'outil de page web seulement. Le PDF de boley.de était illisible ; le dépôt github.com/Brett-0230/Uhr n'a pas été lu (limite de l'outil).

## 1. Sujet exact

- Mouvement **ETA 6497-1** (héritier de l'Unitas 6497), 16½ lignes, remontage manuel, **Lépine**, 17 rubis, **18 000 A/h** [E1, E2]. `confirmée`
- Fonctions : heures, minutes, petite seconde. Pas de date [E1, E4]. `confirmée`
- **Exclus** : 6497-2 (21 600 A/h), 6498-1 et 6498-2 (petite seconde à 6 h) [S3]. Plusieurs pages sur « le 6497 » décrivent en fait le -2 (ex. le rouage de [S3]).
- Boîtier, lunette, cadran, aiguilles et bracelet : **génériques, sans marque**.

## 2. Données du mouvement

| Donnée | Valeur | Source | Confiance |
|---|---|---|---|
| Diamètre d'emboîtage | 36,60 mm | E1, E2, E3, E4 | confirmée |
| Diamètre total | 37,20 mm | E3 (aussi S8) | confirmée |
| Hauteur | 4,50 mm | E1, E3, E4 | confirmée |
| Rubis | 17 | E1, E3, E4 | confirmée |
| Fréquence | 18 000 A/h = 2,5 Hz | E1, E3, E4 | confirmée |
| Réserve de marche | **46 h minimum, 52 h typique** (version 12, 2024) | E1 | confirmée. Les éditions antérieures disent 46 h [E2, E3] ; [S8] dit 50 h |
| Angle de levée | 44° | E1, E2, E3 | confirmée |
| Amplitude | max. 320° (cadran en haut, à 0 h) ; min. 180° (après 24 h) | E3 (2012) | confirmée |
| Amplitude usuelle remontée à fond | environ 270 à 315° | S8 | à vérifier |
| Marche moyenne, qualité standard | ±15 s/jour | E3 | confirmée (édition 2012) |
| Couronne | à 3 h (disposition Lépine) | E1 (schéma Lépine), S4 | à vérifier |
| Petite seconde | **à 9 h**, vue côté cadran, couronne à 3 h | S3, S4, S5 | à vérifier (3 sources secondaires concordantes) |
| Positions de la tige | 1 = marche et remontage ; 2 = mise à l'heure | E1, E3 | confirmée |
| Stop-seconde | E1 l'indique en position 2 ; [S5] dit qu'il n'y en a pas | E1, S5 | **contradiction** : la liste des pièces d'ETA ne contient aucun levier de stop. Ne pas en dessiner |
| Hauteur de tige / hauteur d'emboîtage | 1,85 mm / 0,5 mm | S8, S9 | à vérifier |
| Ressort de barillet | 1,50 x 0,18 x 450 mm (autre cote donnée : 15,0) | S8 | à vérifier |
| Balancier ; spiral ; virole ; porte-piton | laiton doré ; Nivarox 2 ; Nivatronic ; Etachron | E3 | confirmée |
| Ancre ; roue d'échappement ; antichoc | palettes en polyrubis ; acier ; Incabloc | E3 | confirmée |

## 3. Pièces (liste officielle d'ETA, positions 1 à 29 et vis 900 à 906)

Numéros et noms : [E1] (anglais, allemand, français) ; noms français relevés sur [E2], même document. `confirmée`.
La **face** et le **rôle** ne sont pas écrits dans la liste : ils viennent de [S1, S2, S6, S7] et de la mécanique générale (`à vérifier`).
Face C = côté cadran ; face P = côté ponts (fond).

| No | Français | Anglais (usage) | Face | Rôle |
|---|---|---|---|---|
| 1 | Platine, empierrée | Main plate | C et P | bâti qui porte tout |
| 1-1 | Amortisseur de balancier, dessous (Incabloc) | Lower shock absorber | P (logé dans la platine) | protège le pivot inférieur du balancier |
| 1-2 | Fixateur de cadran | Dial fastener | C | retient les pieds du cadran |
| 2 | Tirette | Setting lever | C | suit la tige et choisit remontage ou mise à l'heure |
| 3 | Pignon de remontoir | Winding pinion | C (sur la tige) | fou sur la tige ; entraîne la roue de couronne |
| 4 | Pignon coulant | Sliding pinion | C (sur la tige) | glisse sur le carré de la tige, tourne avec elle |
| 5 | Tige de remontoir | Winding stem | par le côté | reçoit la couronne |
| 6 | Bascule de pignon coulant | Yoke | C | déplace le pignon coulant |
| 7 | Ressort de bascule | Yoke spring | C | rappelle la bascule |
| 8 | Renvoi | Setting wheel | C | relie le pignon coulant à la minuterie |
| 9 | Renvoi intermédiaire | Intermediate setting wheel (même article que 8) | C | idem |
| 10 | Roue de minuterie, montée | Minute wheel | C | roue et pignon qui font la réduction 1:12 |
| 11 | Sautoir de tirette | Setting lever jumper | C | maintient chaque position de la tige |
| 12 | Roue d'échappement | Escape wheel | P | libérée une demi-dent à la fois |
| 13 | Roue moyenne | Third wheel | P | relie centre et seconde |
| 14 | Roue de seconde | Second wheel | P, pivot traversant vers C | porte l'aiguille de petite seconde |
| 15 | Roue de centre | Centre wheel | P, axe traversant vers C | 1 tour par heure |
| 16 | Pont de rouage, empierré | Train wheel bridge | P | tient les pivots du rouage |
| 17 | Barillet complet | Barrel, complete | P | contient le ressort moteur |
| 18 | Pont de barillet, empierré | Barrel bridge | P | tient le barillet |
| 19 | Bague de roue de couronne | Crown wheel ring | P | portée sur laquelle tourne la roue de couronne |
| 20 | Roue de couronne | Crown wheel | P | transmet le remontage au rochet |
| 21 | Ressort de cliquet | Click spring | P | pousse le cliquet dans le rochet |
| 22 | Cliquet | Click | P | empêche le ressort de se dérouler à rebours |
| 23 | Rochet | Ratchet wheel | P | vissé sur l'arbre du barillet ; arme le ressort |
| 24 | Chaussée entraîneuse | Driver cannon pinion | C | tient à friction sur l'axe de centre ; porte l'aiguille des minutes |
| 25 | Ancre | Pallet fork | P | bloque et libère l'échappement, pousse le balancier |
| 26 | Pont d'ancre, empierré | Pallet bridge | P | tient l'ancre |
| 27 | Balancier réglé, avec piton | Timed balance with stud (avec spiral) | P | oscillateur |
| 28 | Pont de balancier, monté | Balance bridge, assembled | P | tient le balancier |
| 28-1 | Pont de balancier | Balance bridge | P | |
| 28-2 | Porte-piton Etachron | Stud support | P | tient l'extrémité extérieure du spiral |
| 28-3 | Raquette inférieure, montée | Lower index | P | règle la longueur active du spiral |
| 28-4 | Raquette supérieure | Upper index (« regulator pointer ») | P | aiguille de réglage |
| 28-5 | Amortisseur de balancier, dessus (Incabloc) | Upper shock absorber | P | protège le pivot supérieur |
| 29 | Roue des heures | Hour wheel | C | folle sur la chaussée ; porte l'aiguille des heures |

| No | Vis (quantité) | Fixe | Confiance |
|---|---|---|---|
| 900 | Vis de tirette (1), spéciale | 2 | confirmée |
| 901 | Vis de sautoir de tirette (1), à tête noyée | 11 | confirmée |
| 902 | Vis de pont (3 barillet, 2 rouage, 1 balancier) | 18, 16, 28 | confirmée |
| 903 | Vis de roue de couronne (1), **filetage à gauche** | 20 | confirmée (E1, E2 signale un pas à gauche) |
| 904 | Vis de cliquet (1) | 22 | confirmée |
| 905 | Vis de rochet (1) | 23 | confirmée |
| 906 | Vis de pont d'ancre (2) | 26 | confirmée |

### Ordre de montage d'ETA [E1, pages 6 à 23] `confirmée`

1. 1 (avec 1-1, 1-2), 2, 900
2. 3, 4, 5 ; serrer 900
3. 6, 7, 8, 9, 10, 11, 901
4. 12, 13, 14, 15, puis 16 et ses vis 902
5. 17, puis 18 et ses vis 902
6. 19, 20, 21, 22, 23, vis 903 à 905
7. 24, 25, puis 26 et ses vis 906
8. 27, 28 (28-1 à 28-5), vis 902
9. 29

Le document n'écrit ni la face ni les retournements (pour ce qui a été lu). Démontage : un horloger amateur retire d'abord 29 et 24 côté cadran, puis, côté fond : pont de balancier, pont d'ancre et ancre, roue de couronne, rochet, cliquet, pont de barillet, pont de rouage, mobiles [S7] (`à vérifier`). Avant de démonter, le ressort doit être désarmé (mécanique générale ; [S7] le mentionne pour le balancier).

### Couches proposées pour la vue éclatée (schéma, `à vérifier`)

Du dessus (cadran) vers le fond : glace ; lunette ; aiguilles ; cadran ; roue des heures ; minuterie, chaussée et mise à l'heure ; platine ; mobiles (barillet, centre, moyenne, seconde, échappement, ancre, balancier) ; ponts, rochet, couronne, cliquet ; vis ; joint ; fond.
La roue de seconde est au-dessus de la roue moyenne dans le 6497 (dans le 6498, dessous) [S3] ; « au-dessus » est rapporté sans préciser la face. Les hauteurs réelles des couches sont `indisponible`.

## 4. Rouage : dents, ailes, vitesses

### 4.1 Lu

**Aucune source officielle ne donne les nombres de dents du 6497-1.**

| Mobile | Dents de la roue | Ailes du pignon | Source | Confiance |
|---|---|---|---|---|
| Barillet | 96 | aucune | S10 | à vérifier |
| Centre | 80 | 12 | S10 | à vérifier |
| Moyenne | 75 | 10 | S10 | à vérifier |
| Seconde | 80 | 10 | S10 | à vérifier |
| Échappement | 15 | 8 | S10 (15 dents aussi : S3, S11, S12) | à vérifier |

- [S10] avertit que sa disposition est approximative et que ses dentures viennent de photos publiques.
- [S11] donne la même formule pour obtenir 18 000 A/h, (80 x 75 x 80 x 2 x 15) / (10 x 10 x 8), comme exemple, sans nommer le 6497. Page par ailleurs incohérente.
- [S3] donne un autre rouage (80 ; 60/10 ; 120/8 ; 15/10) pour **21 600 A/h** : c'est le -2, ne pas l'utiliser.

| Minuterie | Nombre | Source | Confiance |
|---|---|---|---|
| Chaussée (ailes) | 12 | S11 (exemple général), S12 (rapport 36 / pignon = 3) | à vérifier |
| Roue de minuterie (dents) | 36 | S11, S12 | à vérifier |
| Pignon de minuterie (ailes) | 10 | S11 (exemple général) | à vérifier |
| Roue des heures (dents) | 40 | S11 (exemple général) | à vérifier |
| Rochet, roue de couronne, pignons de remontoir, renvois | | | **indisponible** (dessiner un nombre schématique, sans l'afficher) |

### 4.2 Calculé (à partir de 4.1 ; `à vérifier`)

| Vérification | Calcul | Résultat |
|---|---|---|
| Barillet | 96 / 12 = 8 | 1 tour en 8 h |
| Centre vers moyenne | 80 / 10 = 8 | moyenne : 8 tours/h |
| Moyenne vers seconde | 75 / 10 = 7,5 | seconde : 60 tours/h = **1 tour/min** (cohérent) |
| Seconde vers échappement | 80 / 8 = 10 | échappement : 10 tours/min |
| Fréquence | 10 tr/min x 15 dents x 2 x 60 | **18 000 A/h** (cohérent avec ETA) |
| Échappement par alternance | 360° / 30 | 12° (une demi-dent), 5 fois par seconde |
| Balancier | 2,5 Hz | une oscillation complète en 0,4 s, une alternance en 0,2 s |
| Minuterie | (12 / 36) x (10 / 40) | heures = 1/12 des minutes (cohérent) |
| Réserve | 52 h / 8 h | environ 6,5 tours de barillet |

### 4.3 Sens de rotation, **vu côté cadran** (`à vérifier`)

| Mobile | Sens | Appui |
|---|---|---|
| Barillet (en marche) | antihoraire | engrènement |
| Centre, chaussée, aiguille des minutes, roue des heures | horaire | sens des aiguilles |
| Moyenne | antihoraire | S12 |
| Seconde | horaire | engrènement ; aiguille de seconde |
| Échappement | antihoraire | S12 |
| Roue de minuterie | antihoraire | engrènement |

Vu côté fond, tous les sens s'inversent ; [S11] (sans préciser sa vue) donne l'inverse du tableau, ce qui correspond à cette vue.
Balancier : va-et-vient. Ancre : bascule entre deux butées.

## 5. Disposition en plan

- Connu : centre au milieu de la platine ; petite seconde à 9 h et tige à 3 h (côté cadran).
- Angles des autres mobiles et **toutes les distances entre axes : `indisponible`** (aucun texte lu ne les donne ; dessins non vus).
- Le dessin doit donc utiliser une disposition **schématique** : distances qui ferment les engrènements, et mention sur la page que la disposition n'est pas à l'échelle du mouvement réel. [S10] est aussi une approximation : ne pas la copier comme référence.
- Une cote de dent, de module ou d'épaisseur : `indisponible`.

## 6. Fonctionnement et cinq parcours

Sauf mention, le fonctionnement est général (pas propre au 6497-1) et `à vérifier`.

### 6.1 Remonter la montre
Couronne (position 1) → tige → pignon coulant (sur le carré) → pignon de remontoir → roue de couronne → rochet → arbre du barillet → le ressort s'enroule.
Le cliquet, poussé par son ressort, saute de dent en dent (le « cric-cric ») et retient le rochet quand on lâche [S2]. Dans l'autre sens, les dents en rampe du pignon de remontoir glissent sur celles du pignon coulant : rien n'est entraîné [S1, S2].
L'extrémité extérieure du ressort s'accroche à la paroi du tambour [S2].

### 6.2 Du ressort aux aiguilles
Ressort → tambour denté du barillet → pignon et roue de centre (1 tour/h) → pignon et roue moyenne → pignon et roue de seconde (1 tour/min, petite seconde) → pignon et roue d'échappement. La vitesse monte, le couple descend [S11, S2].
Chaussée (sur l'axe de centre) → aiguille des minutes ; chaussée → roue de minuterie → pignon de minuterie → roue des heures (1/12) [S1, S2, S11].

### 6.3 Le tic-tac (échappement à ancre suisse) [S6, S2]
1. **Repos** : une dent appuie sur la face de repos d'une palette ; le rouage est arrêté et le balancier oscille librement.
2. **Dégagement** : la cheville du plateau du balancier entre dans la fourchette et fait tourner l'ancre ; la dent quitte le repos (léger recul dû au tirage).
3. **Impulsion** : la dent pousse le plan incliné de la palette ; l'ancre pousse la cheville et rend de l'énergie au balancier.
4. **Chute** : la roue avance librement jusqu'à ce que la dent opposée tombe au repos sur l'autre palette ; l'ancre finit contre sa butée.
5. **Sécurité** : le dard et les cornes de la fourchette empêchent l'ancre de se renverser pendant l'arc libre.

Puis la même chose dans l'autre sens. Le balancier est ramené par le spiral ; son inertie et la raideur du spiral fixent la durée [S2].
Animation : amplitude d'environ 270° de part et d'autre (entre 180 et 320° d'après E3) ; la cheville n'agit que sur l'angle de levée de 44° [E1] ; l'échappement n'avance que pendant ce passage.

### 6.4 Régler la précision
La raquette porte des goupilles entre lesquelles passe le spiral. La déplacer change la **longueur active** du spiral [S13]. Spiral actif plus court : plus raide, la montre avance ; plus long : elle retarde (mécanique générale).
Sur ce mouvement : raquettes 28-3 et 28-4, porte-piton Etachron 28-2 [E1]. La procédure de réglage d'ETA (et le repère d'alignement) : `indisponible`.

### 6.5 Mettre à l'heure
Tirer la couronne (position 2) → la tige entraîne la tirette → la bascule pousse le pignon coulant → il quitte le pignon de remontoir et engrène avec les renvois → roue de minuterie → chaussée (minutes) et roue des heures [S1]. Le sautoir de tirette tient la position [S2 ; E1 pour les pièces].
La chaussée **glisse à friction** sur l'axe de centre : on peut tourner les aiguilles sans forcer le rouage. Trop lâche, les aiguilles dérivent ; trop serrée, la mise à l'heure est dure [S1].

### 6.6 Rubis et antichoc
- Rubis synthétiques : paliers durs à faible frottement pour les pivots, palettes de l'ancre et cheville [S2, S14]. Le 6497-1 en a 17 [E1]. **Répartition exacte des 17 : `indisponible`** ; ne pas numéroter les rubis.
- Incabloc : les paliers du balancier sont tenus par un ressort ; au choc ils cèdent, une portée plus forte de l'axe bute et encaisse, puis le ressort recentre [S15].

## 7. Habillage générique

Rôles : [S16] (`à vérifier`).

| Pièce | Rôle | Matériaux sourcés |
|---|---|---|
| Carrure | anneau principal qui entoure le mouvement | |
| Cornes | attachent le bracelet | |
| Lunette | anneau côté cadran qui tient la glace | |
| Glace | protège le cadran, le laisse lire | verre minéral, plastique ou saphir synthétique [S16] |
| Fond | ferme le boîtier ; vissé ou clipsé ; parfois vitré | |
| Couronne | manœuvre la tige | |
| Joints | étanchéité entre les pièces | élastomère, plastique ou métal [S16] |
| Cadran | porte les heures et le guichet de petite seconde à 9 h | `indisponible` |
| Aiguilles (heures, minutes, petite seconde) | indiquent l'heure | `indisponible` ; alésages 2,00 / 1,15 / 0,27 mm [S8], à vérifier |
| Bracelet et barrettes | tiennent la montre au poignet | `indisponible` (mécanique générale, sans page lue) |

Cotes du boîtier et du bracelet : `indisponible` ; à choisir comme schéma autour du mouvement de 37,2 mm, sans les présenter comme des données.

## 8. Ce qui manque, contradictions, questions

**Manque** : dentures officielles (tout le rouage), dentures du remontoir, disposition en plan et entraxes, hauteurs par couche, répartition des 17 rubis, procédure officielle de réglage, matériaux du cadran, des aiguilles et du bracelet.

**Contradictions**
- Réserve de marche : 46 h (éditions 2012 et 2016) ; 46 h min. et 52 h typique (2024) ; 50 h [S8].
- Stop-seconde : oui [E1] ; non [S5]. Aucune pièce de stop dans la liste.
- Diamètre : 36,60 (emboîtage) et 37,20 mm (total) ; ce ne sont pas deux valeurs concurrentes [E3].
- [S5] écrit 18 800 A/h dans son tableau et 18 000 dans son texte : coquille.

**Questions pour le propriétaire**
1. Accepte-t-il un rouage aux dentures `à vérifier` (une source, cohérente par le calcul) et une disposition en plan schématique, annoncées sur la page ?
2. Fond vitré (on verrait les ponts) ou fond plein dans la vue assemblée ?

## 9. Sources

| Réf. | Titre | Adresse | Nature |
|---|---|---|---|
| E1 | ETA, Communication technique CT 6497-1, version 12 (06.12.2024) | https://shopb2b.eta.ch/technicaldocuments/index/pdf/id/1631 | officielle |
| E2 | ETA, même communication technique, copies | https://www.beco-technic.com/media/0c/44/c0/1619813136/eta_6497-1_de_en_fr.pdf et https://patrimoine.bourgognefranchecomte.fr/documents/ETA_6497-1.pdf (aussi http://www.files.masteroftime.ch/6497-1%20ETA%20Technical%20communication.pdf, v10, 2016) | officielle, copie |
| E3 | ETA, Information habillage et fabrication 6497-1, v10 (25.01.2012) | http://www.files.masteroftime.ch/6497-1%20ETA%20Manufacturing%20information.pdf | officielle, copie |
| E4 | ETA, Catalogue Mecaline 2016 | https://www.eta.ch/sites/default/files/downloads-items/ETA_Catalogue_Mecaline_2016_0.pdf | officielle |
| S1 | Worn & Wound, Keyless works and hand setting | https://wornandwound.com/watchmakers-bench-what-makes-it-tick-part-3-keyless-works-and-the-hand-setting-mechanism/ | magazine |
| S2 | B. Ciechanowski, Mechanical Watch | https://ciechanow.ski/mechanical-watch/ | vulgarisation (autre mouvement) |
| S3 | Horology Student, Unitas/ETA 6497 6498 | http://horology-student.org/movements/modern-eta-and-clones/unitas-eta-6497-6498/ | amateur |
| S4 | Monochrome, History of the ETA Unitas 6497 and 6498 | https://monochrome-watches.com/history-eta-unitas-6497-and-6498-hand-wound-lepine-savonette-movements-technical-guide | magazine |
| S5 | Caliber Corner, ETA 6497-1 | https://calibercorner.com/eta-6497-1/ | base amateur |
| S6 | Wikipédia, Échappement (horlogerie) | https://fr.wikipedia.org/wiki/%C3%89chappement_(horlogerie) | encyclopédie |
| S7 | Case & Caliber, ETA 6497 disassembly | https://caseandcaliber.com/eta-6497-disassembly/ | amateur |
| S8 | Ranfft, Unitas 6497-1 | https://ranfft.org/caliber/10350-Unitas-6497-1 | base privée |
| S9 | Ranfft, Unitas 6497 | https://ranfft.org/caliber/10348-Unitas-6497 | base privée |
| S10 | Watch Movement Museum, ETA 6497-1 en 3D | https://www.watchmovementmuseum.com/explore/eta-6497 | site de visualisation, approximatif |
| S11 | HorloLearn, Le rouage | https://www.horlolearn.ch/theorie/rouage | pédagogique, incohérences |
| S12 | jmogl, ETA-6497_Watch_Movement_Sim (dépôt MIT) | https://github.com/jmogl/ETA-6497_Watch_Movement_Sim | projet personnel |
| S13 | Fondation de la Haute Horlogerie, Raquette | https://www.hautehorlogerie.org/fr/watches-and-culture/connaissances-horlogeres/encyclopedie/raquette | fondation |
| S14 | Fondation de la Haute Horlogerie, Empierrage | https://www.hautehorlogerie.org/fr/watches-and-culture/connaissances-horlogeres/encyclopedie/empierrage | fondation |
| S15 | Wikipedia, Incabloc shock protection system | https://en.wikipedia.org/wiki/Incabloc_shock_protection_system | encyclopédie |
| S16 | Horopedia, The watch case | https://horopedia.org/middle-part/watch-case/ | encyclopédie en ligne |
