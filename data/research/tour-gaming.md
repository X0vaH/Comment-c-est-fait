# Recherche : tour d'ordinateur de jeu (`tour-gaming`, type `ordinateur`)

Date de consultation de toutes les sources : **2026-12-08**.
Confiance : `confirmée` = source officielle (fabricant, organisme, éditeur du système) ouverte et lue ;
`à vérifier` = source secondaire seule, fiche d'une variante voisine, ou extrait de recherche sans page lue ;
`indisponible` = introuvable ou illisible.

## 1. Sujet exact

Tour ATX de milieu de gamme, processeur AMD, carte graphique dédiée, refroidissement à air. Sans écran, clavier, souris ni Windows.

| # | Pièce | Modèle exact | Numéro de pièce |
|---|---|---|---|
| 1 | Boîtier | Corsair FRAME 4000D RS, noir (3 ventilateurs RS120) | CC-9011312-WW |
| 2 | Carte mère | MSI MAG B650 TOMAHAWK WIFI (ATX, AM5) | B650TOMAHAWKWIFI (7D75) |
| 3 | Processeur | AMD Ryzen 5 7600X | 100-100000593WOF |
| 4 | Refroidisseur | Thermalright Peerless Assassin 120 SE (sans ARGB, pas V2 ni V3), avec pâte TF7 | sur Best Buy : référence du vendeur seulement |
| 5 | Mémoire | Corsair Vengeance DDR5 16 Go (2 x 8 Go) 6000 | CMK16GX5M2Y6000Z36 |
| 6 | Carte graphique | MSI GeForce RTX 5060 Ti 8G SHADOW 2X OC (**pas** la « OC PLUS ») | G506T-8S2C |
| 7 | SSD | Kingston NV3 1 To, M.2 2280 | SNV3S/1000G |
| 8 | Alimentation | Corsair RM750e (RMe 2025), 750 W, noire | CP-9020295-NA |

Compris avec les pièces ci-dessus (rien à acheter) : dissipateur du SSD (M.2 Shield Frozr de la carte mère), module Wi-Fi et antennes
(carte mère), pâte thermique (refroidisseur), ventilateurs, filtres et visserie (boîtier), câbles d'alimentation (bloc), pile (carte mère).

Compatibilité vérifiée :
- 7600X (AM5) sur B650 TOMAHAWK WIFI (AM5, séries 7000/8000/9000) : confirmée [M1].
- Hauteur du refroidisseur 155 mm [T1] sous la limite du boîtier, 170 mm [C1] : confirmée.
- Longueur de la carte graphique 231 mm (Best Buy) ou 226 mm (fiche MSI de la « OC PLUS »), limite 430 mm [C1] : confirmée dans les deux cas.
- Bloc 140 mm, limite 220 mm [C1][C3] ; carte mère ATX 304 x 243 mm acceptée [M1][C1] : confirmée.
- Mémoire sous les ventilateurs du refroidisseur (centre du socle à la première fente : 53,60 mm [M1]) : **à vérifier** ; la hauteur des barrettes n'est pas publiée sur la page lue. Le ventilateur avant peut devoir être remonté.

## 2. Pièces à montrer, rôle et liens

### 2.1 Boîtier et panneaux (Corsair FRAME 4000D RS)
Rôle : porte et protège tout, guide l'air.

| Information | Source | Confiance |
|---|---|---|
| Côté gauche : vitre trempée ; côté droit : acier ; façade en acier ajouré « 3D-Y » | C1 | confirmée |
| Dimensions 486 (H) x 490 (L) x 239 mm (l) (C1) ; 487 x 239 x 486 mm (extrait du guide) ; poids 8,2 kg (Best Buy) | C1, B-case | confirmée / à vérifier |
| Vitre : desserrer les vis à serrage manuel arrière, pivoter, soulever des ergots avant. Panneau acier : dévisser à l'arrière. Façade : tirer (2 attaches à bille). Dessus : 2 vis imperdables et une sangle (pas une poignée) | C2 | confirmée |
| 3 filtres amovibles : avant, latéral (magnétique), dessous (bloc) ; nettoyage à l'air comprimé ou à l'eau, bien sécher | C2 | confirmée |
| 3 ventilateurs RS120 PWM de 120 mm, chaînables, préinstallés | C1, C2 | confirmée |
| **Emplacement** des 3 ventilateurs préinstallés | | indisponible |
| Places : avant 3x120 / 2x140 / 2x200 ; dessus 3x120 / 2x140 ; arrière 1x120/140 ; côté 3x120 / 2x140 ; cache du bloc 2x120 | C2 | confirmée |
| 7 fentes d'extension horizontales (Best Buy annonce 11) ; support anti-affaissement de carte graphique ; 37 mm pour les câbles | C1 | confirmée (fentes : sources en désaccord) |
| Façade : bouton d'alimentation avec DEL, 2 USB 3.2 Gen 1 Type-A, 1 USB Type-C, 1 prise combinée casque/micro | C1, C2 | confirmée |
| USB-C de façade : « Gen 2 » (C1) contre « Gen 2x2 20 Gb/s » (C2). Le connecteur JUSB1 de la carte mère est à 10 Gb/s [M1] | C1, C2, M1 | sources en désaccord ; au plus 10 Gb/s ici |
| Bouton de redémarrage : cité par un guide Corsair (C4), absent de la liste du modèle RS (C2) | C2, C4 | à vérifier ; ne pas le dessiner sans confirmation |

Visserie et entretoises (C2 ; les quantités varient selon le modèle de la série, **confirmée** pour la série seulement) :
18 vis carte mère / disque 6-32 x 6 mm ; 8 à 16 vis SSD M3 x 5 mm ; 12 à 28 vis autotaraudeuses de ventilateur ; 8 à 12 vis longues 6-32 x 30 mm ;
1 entretoise de carte mère de rechange ; 2 entretoises pour montage vertical (non utilisé ici) ; fixations InfiniRail.
Les entretoises tiennent la carte mère décollée du métal ; une entretoise en trop sous la carte est interdite (court-circuit possible) [M1] : confirmée.

### 2.2 Carte mère (MSI MAG B650 TOMAHAWK WIFI)
Rôle : relie toutes les pièces, distribue les données et une partie du courant. Format ATX 304 x 243 mm. Source : M1 (guide) et M2 (fiche), **confirmée**.

| Élément | Détail | Relié à |
|---|---|---|
| Socle | AM5 | processeur |
| Jeu de puces | AMD B650 | processeur ; fentes, ports et SATA secondaires |
| DIMM | 4 fentes DDR5 double canal (A1, A2, B1, B2) ; avec 2 barrettes : **A2 et B2** ; jusqu'à 256 Go (Best Buy dit 128) ; EXPO | processeur |
| PCI_E1 | PCIe 4.0 x16, **venant du processeur** | carte graphique |
| PCI_E2 / PCI_E3 | PCIe 4.0 x2 / PCIe 3.0 x1, du jeu de puces ; PCI_E2 partage la bande passante avec M2_3 | vides |
| M2_1, M2_2 | PCIe 4.0 x4 du processeur ; M2_1 sous dissipateur Shield Frozr avec coussinet thermique, attache EZ M.2 Clip | SSD (M2_1 proposé) |
| M2_3 | PCIe 4.0 x4 du jeu de puces, avec dissipateur | vide |
| SATA | 6 ports 6 Gb/s (jeu de puces et ASM1061) | vides dans ce montage |
| Wi-Fi / Bluetooth | module préinstallé dans une fente M.2 Key-E ; Wi-Fi 6E, Bluetooth 5.3 (Best Buy dit « Wi-Fi 6 ») ; 2 prises d'antenne, antennes fournies | arrière du boîtier |
| Réseau filaire | Realtek 8125BG, 2,5 Gb/s | prise RJ45 |
| Audio | codec Realtek ALC4080, 7.1 | prises arrière et JAUD1 |
| Contrôleur de surveillance | Nuvoton NCT6687D-R : températures, vitesses des ventilateurs | ventilateurs |
| BIOS | mémoire flash 256 Mb, UEFI AMI | |
| Alimentation | ATX_PWR1 (24 broches), CPU_PWR1 et CPU_PWR2 (2 x 8 broches EPS 12 V) | bloc |
| Ventilateurs | CPU_FAN1, PUMP_FAN1, SYS_FAN1 à 6 (4 broches) | refroidisseur, boîtier |
| Façade | JFP1 (alimentation, redémarrage, DEL), JFP2 (haut-parleur/buzzer), JAUD1, JUSB1 (USB-C 10 Gb/s), JUSB2 (USB 5 Gb/s, 2 ports), JUSB3-4 (USB 2.0) | façade |
| Autres | JRGB1-2, JARGB_V2_1-2, JTPM1, JCI1, JDASH1, JOCFS1, JBAT1 (effacement CMOS) | |
| Diagnostic | 4 DEL EZ Debug : CPU, DRAM, VGA, BOOT | |
| Pile | pile bouton, entre PCI_E1 et PCI_E2 sur le plan ; alimente la mémoire CMOS (réglages) | |
| Type de pile CR2032 | non écrit dans le texte extrait du guide de cette carte | à vérifier |

Disposition (plan « Overview of Components » du guide M1, p. 26, **confirmée**) : socle en haut au centre ; DIMM à droite du socle ; CPU_PWR1-2 en haut à gauche ;
ATX_PWR1 et JUSB1 au bord droit ; M2_1 sous le socle puis PCI_E1, pile, PCI_E2, M2_2, PCI_E3 en descendant ; SATA et JUSB2 au bord droit, plus bas ; JFP, JUSB3-4, JAUD1 au bord inférieur.
PDF du guide : https://download-2.msi.com/archive/mnu_exe/mb/MAGB650TOMAHAWKWIFI.pdf

Ports arrière : bouton Flash BIOS ; HDMI 2.1 et DisplayPort 1.4 (**graphique intégré du processeur seulement**) ; 3 USB-A 10 Gb/s ; 1 USB-C 20 Gb/s ;
4 USB-A 5 Gb/s ; 2 USB-A 2.0 ; RJ45 2,5 Gb/s ; 2 antennes ; 5 prises audio ; 1 sortie optique S/PDIF. Plaque arrière préinstallée.
Dans la boîte : carte, guide rapide, avis, 1 câble SATA, antennes, 2 jeux EZ M.2 Clip, autocollants de câbles.

### 2.3 Processeur (AMD Ryzen 5 7600X)
Rôle : exécute le programme du jeu et prépare le travail de la carte graphique.

| Caractéristique | Source | Confiance |
|---|---|---|
| 6 cœurs, 12 fils ; base 4,7 GHz, maximum 5,3 GHz ; cache total 38 Mo ; 105 W de TDP ; AM5 ; Zen 4 | A1 | confirmée |
| Gravure TSMC 5 nm (puce de cœurs) et puce d'entrées-sorties 6 nm ; DDR5 ; PCIe 5.0 sur la plateforme | A1 | confirmée |
| Tjmax 95 °C ; refroidisseur non fourni ; cache L2 6 Mo et L3 32 Mo | page AMD A2 vue en extrait seulement | à vérifier |
| Deux encoches et un triangle doré (broche 1) pour l'orientation ; capot protecteur du socle à conserver | M1 | confirmée |

### 2.4 Pâte thermique et refroidisseur (Peerless Assassin 120 SE)
Rôle : la pâte comble les vides entre le capot du processeur et la base ; le refroidisseur emporte la chaleur. Lien : fixé au socle AM5 ; ventilateurs sur CPU_FAN1.

| Caractéristique | Source | Confiance |
|---|---|---|
| Double tour, 6 caloducs de 6 mm, base de cuivre nickelé ; 125 x 110 x 155 mm ; 730 g | T1 | confirmée |
| Ventilateur TL-C12C : 120 x 120 x 25 mm, 1550 tr/min ±10 %, 66,17 pi³/min, 1,53 mm H2O, 25,6 dBA, 4 broches PWM | T1 | confirmée |
| 2 ventilateurs ; AM4/AM5 | T1 (compatibilité), B-cooler (2 ventilateurs) | confirmée / à vérifier |
| Pâte TF7 fournie ; câble en Y vers un seul connecteur | extraits de recherche (T2, manuals.plus) | à vérifier |
| Mettre une couche de pâte entre processeur et dissipateur ; un dissipateur est obligatoire | M1 | confirmée |

Les pages Best Buy et Thermalright donnent des dimensions et un poids différents (125 x 135 x 155 mm, 0,97 kg avec ventilateurs) : la fiche du fabricant donne le radiateur seul.

### 2.5 Mémoire vive (Corsair Vengeance 2 x 8 Go)
Rôle : garde les données du jeu en cours ; vidée à l'extinction. Lien : fentes A2 et B2, reliées au processeur.

| Caractéristique | Source | Confiance |
|---|---|---|
| DDR5, 2 x 8 Go, 6000, 1,35 V, non tamponnée, 288 broches, dissipateur aluminium gris, sans RGB | B-ram | à vérifier |
| CL36 (suffixe Z36) ; sans profil EXPO activé : 4800, CL40, 1,1 V | C5 : fiche du kit **voisin** CMK16GX5M2E6000Z36 | à vérifier |
| Activer la fréquence annoncée dans le BIOS (EXPO) | M1 | confirmée |

### 2.6 Carte graphique (MSI RTX 5060 Ti 8G SHADOW 2X OC)
Rôle : calcule les images et les envoie à l'écran. Liens : PCI_E1 ; câble PCIe du bloc ; écran sur **ses** sorties.

| Caractéristique | Source | Confiance |
|---|---|---|
| 8 Go GDDR7, 231 x 126 x 50 mm, 724 g, 2 ventilateurs, base en cuivre nickelé | B-gpu | à vérifier |
| Puce RTX 5060 Ti : 4608 cœurs CUDA, bus mémoire 128 bits, PCIe 5, 180 W, 600 W d'alimentation au minimum, un câble PCIe 8 broches | N1 (référence NVIDIA) | confirmée pour la puce |
| 3 DisplayPort 2.1b, 1 HDMI 2.1b, 1 x 8 broches, 226 x 126 x 41 mm, 553 g, PCIe 5.0 x16 câblé en x8 | G1 : fiche de la **OC PLUS** (G506T-8S2CP) | à vérifier |
| Dimensions : 231 x 126 x 50 mm (B-gpu) contre 226 x 126 x 41 mm (G1, variante voisine) | | sources en désaccord |
| Fiche MSI du modèle exact | refusée (403) | indisponible |

Dans cette carte mère (PCIe 4.0), la liaison se fait au plus en PCIe 4.0 (déduction à partir de M1 et N1).

### 2.7 SSD et dissipateur (Kingston NV3 1 To)
Rôle : garde le système, les jeux et les fichiers sans courant. Lien : M2_1, directement au processeur ; dissipateur de la carte mère par-dessus (retirer la pellicule du coussinet [M1]).

| Caractéristique | Source | Confiance |
|---|---|---|
| NVMe PCIe 4.0 x4, M.2 2280 (22 x 80 x 2,3 mm), simple face, 7 g | K1 | confirmée |
| 1 To : lecture 6000 Mo/s, écriture 4000 Mo/s (Best Buy annonce 5000 en écriture) ; endurance 320 To écrits ; 0 à 70 °C ; garantie limitée 5 ans | K1 | confirmée |

### 2.8 Bloc d'alimentation (Corsair RM750e, CP-9020295-NA)
Rôle : transforme le courant de la prise (100-240 V) en tensions continues. Source : C3, **confirmée**.
- 750 W ; +12 V : 54,2 A (un autre document Corsair, vu en extrait, indique 62,5 A : sources en désaccord) ; +3,3 V 20 A ; +5 V 20 A ; +5 V de veille 3 A.
- Entièrement modulaire ; ATX 3.1, PCIe 5.1 ; Cybenetics Gold ; ventilateur 120 mm avec arrêt à faible charge ; 140 x 150 x 86 mm ; 7 ans de garantie.
- Câbles : 1 x 24 broches (610 mm) ; 2 x EPS 4+4 (750 mm) ; 1 x 12V-2x6 (650 mm) ; 1 x adaptateur 12V-2x6 vers 2 x 8 broches ; 1 x PCIe 6+2 (650 mm) ; 1 câble 4 x SATA ; 1 câble 2 x SATA + 2 x PATA.

## 3. Ce qui est branché à quoi

| De | Vers | Câble ou contact | Confiance |
|---|---|---|---|
| Prise murale | bloc | cordon secteur | confirmée (C3, M1) |
| Bloc | ATX_PWR1 | 24 broches | confirmée (M1, C3) |
| Bloc | CPU_PWR1 (et CPU_PWR2 au besoin) | EPS 8 broches | confirmée (M1, C3) |
| Bloc | carte graphique | PCIe 6+2 (8 broches) | à vérifier (connecteur : N1, G1) |
| Processeur | socle AM5 | contacts | confirmée |
| Mémoire | DIMM A2 et B2 | enfichée | confirmée (M1) |
| Carte graphique | PCI_E1 | enfichée, vissée à l'arrière | confirmée (M1) |
| SSD | M2_1 | enfiché, attache | confirmée (M1) |
| Ventilateurs du refroidisseur | CPU_FAN1 | 4 broches | confirmée (connecteur) ; câble en Y à vérifier |
| Ventilateurs du boîtier (chaînés) | un SYS_FAN | 4 broches PWM | chaînage confirmé (C1) ; le choix du connecteur est libre |
| Bouton et DEL | JFP1 | fils de façade | confirmée (M1, C1) |
| USB-C de façade | JUSB1 | câble | confirmée |
| 2 USB-A de façade | JUSB2 | câble | confirmée |
| Casque/micro de façade | JAUD1 | câble | confirmée |
| Antennes | prises arrière | vissées | confirmée (M1) |
| Écran | carte graphique | DisplayPort ou HDMI | confirmée (principe) |

Aucun câble de données SATA dans ce montage (pas de disque SATA).

## 4. Fonctionnement

### 4.1 Distribution du courant
1. Tant que le bloc est branché (et son interrupteur fermé), la sortie +5 V de veille reste active [I1] : confirmée.
2. Le bouton de façade envoie une demande à la carte mère par JFP1 [M1] ; la carte met le signal PS_ON# à l'état bas et le bloc allume +12, +5, +3,3 et -12 V [I1] : confirmée.
3. Quand les tensions sont stables, le bloc signale PWR_OK à la carte [I2] : confirmée.
4. Le processeur est alimenté par les câbles EPS 12 V ; la carte graphique par son câble 8 broches et par la fente ; la carte mère distribue au reste (mémoire, SSD, ventilateurs). Les câbles sont confirmés ; la part fournie par la fente et les régulateurs de tension sont `à vérifier`.
Repère calculé : 105 W (TDP processeur) + 180 W (carte graphique) = 285 W annoncés, hors autres pièces, pour un bloc de 750 W. Le TDP n'est pas la consommation maximale.

### 4.2 Séquence de démarrage
1. Courant et PWR_OK (4.1) [I1][I2].
2. Le microprogramme UEFI (puce flash de la carte) démarre, avec les réglages gardés grâce à la pile [M1].
3. Vérification du matériel (POST) : DEL EZ Debug CPU, DRAM, VGA, BOOT [M1].
4. Touche Suppr : réglages du BIOS ; F11 : choix du périphérique de démarrage [M1].
5. L'UEFI lance le gestionnaire de démarrage de Windows, qui lance le système depuis le SSD [W1] (page sur Windows 10, principe général) : confirmée pour le principe. Windows n'est pas compté dans le budget.
Ordre interne détaillé (entraînement de la mémoire, etc.) : indisponible.

### 4.3 Trajet des données pendant un jeu
1. Chargement : SSD (M2_1, PCIe x4) vers le processeur et la mémoire vive [M1] ; les données destinées au graphique sont copiées vers la mémoire de la carte graphique par PCIe. Avec DirectStorage, un jeu peut faire décompresser ses données par la carte graphique, sinon c'est le processeur [W2] : confirmée.
2. Jeu en cours : clavier et souris (USB) vers le processeur ; le processeur calcule la logique avec la mémoire vive.
3. Le jeu parle à Direct3D, au pilote, puis au noyau graphique de Windows, qui transmet à la carte [W3] : confirmée.
4. La carte graphique calcule l'image dans sa mémoire GDDR7 et l'envoie à l'écran par DisplayPort ou HDMI.
5. Son : codec ALC4080 ; réseau : prise RJ45 ou module Wi-Fi [M1].
Les étapes 2 et 4 sont du fonctionnement général, `à vérifier` (pas de source dédiée lue). Le chemin précis réseau/USB (processeur ou jeu de puces) : voir la liste des ports arrière du guide ; pour le Wi-Fi, le réseau et l'audio : indisponible.

### 4.4 Air et chaleur
- Principe : entrée d'air par l'avant, sortie par l'arrière ou le dessus ; un peu plus d'entrée que de sortie (pression positive) limite la poussière [I3] : confirmée.
- Montage proposé (choix de dessin, pas une donnée Corsair) : ventilateurs de façade en entrée, 1 à l'arrière en sortie ; les 2 tours du refroidisseur soufflent vers l'arrière. La répartition d'usine est indisponible. Le sens du refroidisseur est `à vérifier`.
- Chemin de la chaleur du processeur : capot, pâte, base de cuivre, caloducs, ailettes, air, sortie.
- Carte graphique : ses 2 ventilateurs soufflent sur son radiateur (B-gpu, `à vérifier`). SSD : coussinet et dissipateur [M1]. Bloc : son propre ventilateur ; filtre sous le boîtier [C2][C3].
- Entretien : dépoussiérer à l'air comprimé aux quelques mois, en retenant les pales [I3] ; filtres [C2].

## 5. Prix (CAD, avant taxes), relevés le 2026-12-08

Best Buy Canada : lus dans les données publiques des fiches produit (`/api/v2/json/product/<sku>`).
Canada Computers (403, protection Cloudflare) et Amazon.ca (503) refusent la lecture automatique ; rien n'a été contourné.

| Pièce | Best Buy | Vendeur et stock en ligne | Lien Best Buy | Canada Computers | Amazon.ca |
|---|---|---|---|---|---|
| Boîtier | 139,99 $ | Best Buy ; **épuisé en ligne** | https://www.bestbuy.ca/en-ca/product/corsair-frame-4000d-mid-tower-atx-computer-case-black/18906095 | indisponible | indisponible |
| Carte mère | 239,99 $ | Best Buy ; en stock | https://www.bestbuy.ca/en-ca/product/msi-b650-tomahawk-wifi-atx-am5-ddr5-motherboard-for-amd-ryzen-9000-8000-7000-series-cpus/16550116 | indisponible | indisponible |
| Processeur | 214,98 $ (courant 289,98 $) | Best Buy ; en stock | https://www.bestbuy.ca/en-ca/product/amd-ryzen-5-7600x-6-core-4-7ghz-am5-processor/16489534 | indisponible | indisponible |
| Refroidisseur | 51,99 $ | **vendeur tiers Blue Ocean** ; en stock | https://www.bestbuy.ca/en-ca/product/peerless-assassin-120-se-cpu-air-cooler-6-heat-pipes-cpu-cooler-dual-120mm-tl-c12c-pwm-fan-aluminium-heatsink-cover-aghp-technology-for-amd-am4-am5-intel-1150-1151-1200-1700/19470673 | indisponible | indisponible |
| Mémoire | 435,99 $ | Best Buy ; en stock | https://www.bestbuy.ca/en-ca/product/corsair-vengeance-16gb-2-x-8gb-ddr5-6000mhz-desktop-memory-cmk16gx5m2y6000z36/19774883 | indisponible | indisponible |
| Carte graphique | 569,99 $ | Best Buy ; **épuisée** | https://www.bestbuy.ca/en-ca/product/msi-geforce-rtx-5060-ti-shadow-2x-oc-8gb-gddr7-video-card/19271268 | indisponible | indisponible |
| SSD | 239,99 $ (courant 269,99 $, jusqu'au 2026-12-28) | Best Buy ; en stock | https://www.bestbuy.ca/en-ca/product/kingston-nv3-1tb-nvme-pci-e-internal-solid-state-drive-nv3/18218228 | indisponible | indisponible |
| Alimentation | 124,98 $ (courant 144,98 $, fin annoncée 2026-12-11) | Best Buy ; en stock | https://www.bestbuy.ca/en-ca/product/corsair-rme-series-750-watt-atx-modular-power-supply/18933273 | indisponible | indisponible |

**Totaux**
- Best Buy : 8 pièces sur 8 ont un prix : **2 017,90 $** (dont 2 épuisées en ligne et 1 d'un vendeur tiers).
- Canada Computers : 8 prix manquants sur 8, pas de total.
- Amazon.ca : 8 prix manquants sur 8, pas de total.

Liens de recherche (prix `indisponible`) :

| Pièce | Canada Computers | Amazon.ca |
|---|---|---|
| Boîtier | https://www.canadacomputers.com/en/search?s=CC-9011312-WW | https://www.amazon.ca/s?k=CC-9011312-WW |
| Carte mère | https://www.canadacomputers.com/en/search?s=MAG+B650+TOMAHAWK+WIFI | https://www.amazon.ca/s?k=MSI+MAG+B650+TOMAHAWK+WIFI |
| Processeur | https://www.canadacomputers.com/en/search?s=Ryzen+5+7600X | https://www.amazon.ca/s?k=AMD+Ryzen+5+7600X |
| Refroidisseur | https://www.canadacomputers.com/en/search?s=Peerless+Assassin+120+SE | https://www.amazon.ca/s?k=Thermalright+Peerless+Assassin+120+SE |
| Mémoire | https://www.canadacomputers.com/en/search?s=CMK16GX5M2Y6000Z36 | https://www.amazon.ca/s?k=CMK16GX5M2Y6000Z36 |
| Carte graphique | https://www.canadacomputers.com/en/search?s=RTX+5060+Ti+8G+SHADOW+2X+OC | https://www.amazon.ca/s?k=MSI+RTX+5060+Ti+8G+SHADOW+2X+OC |
| SSD | https://www.canadacomputers.com/en/search?s=SNV3S%2F1000G | https://www.amazon.ca/s?k=SNV3S%2F1000G |
| Alimentation | https://www.canadacomputers.com/en/search?s=CP-9020295-NA | https://www.amazon.ca/s?k=CP-9020295-NA |

Pièces comprises (pâte, Wi-Fi, dissipateur M.2, ventilateurs, filtres, câbles, vis, pile) : pas de rangée de magasin ; indiquer avec quelle pièce elles viennent.
Clés proposées pour la page : `bestbuy` (bestbuy.ca), `canadacomputers` (canadacomputers.com), `amazon` (amazon.ca).

## 6. Sources

| Réf. | Titre | Adresse |
|---|---|---|
| M1 | MSI, MAG B650 TOMAHAWK WIFI User Guide | https://download-2.msi.com/archive/mnu_exe/mb/MAGB650TOMAHAWKWIFI.pdf |
| M2 | MSI, fiche MAG B650 TOMAHAWK WIFI | https://storage-asset.msi.com/datasheet/mb/tr/MAG-B650-TOMAHAWK-WIFI.pdf |
| C1 | Corsair, FRAME 4000D RS | https://www.corsair.com/ww/en/p/pc-cases/cc-9011312-ww/frame-4000d-rs-modular-mid-tower-pc-case-cc-9011312-ww |
| C2 | Corsair, FRAME 4000 Series Mid-Tower PC Case (guide) | https://www.corsair.com/us/en/explorer/diy-builder/cases/corsair-frame-4000-series/ |
| C3 | Corsair, RM750e (CP-9020295-NA) | https://www.corsair.com/us/en/p/psu/cp-9020295-na/rme-series-rm750e-fully-modular-low-noise-atx-power-supply-cp-9020295-na |
| C4 | Corsair, FRAME 4000D Series: Everything you need to know | https://www.corsair.com/us/en/explorer/diy-builder/cases/frame-4000d-series-everything-you-need-to-know/ |
| C5 | Corsair, Vengeance 16 Go CMK16GX5M2E6000Z36 (kit voisin) | https://www.corsair.com/us/en/p/memory/cmk16gx5m2e6000z36/vengeance-16gb-2x8gb-ddr5-dram-6000mts-cl36-amd-expo-intel-xmp-memory-kit-cmk16gx5m2e6000z36 |
| A1 | AMD, communiqué de lancement Ryzen 7000 | https://ir.amd.com/news-events/press-releases/detail/1089/amdlaunches-ryzen-7000-series-desktop-processors-with-zen-4-architecture-the-fastest-core-in-gaming |
| A2 | AMD, page Ryzen 5 7600X (**non ouverte** : délai dépassé) | https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7600x.html |
| T1 | Thermalright, Peerless Assassin 120 SE | https://www.thermalright.com/product/peerless-assassin-120-se/ |
| T2 | Thermalright, Support (**vu en extrait**) | https://www.thermalright.com/support/ |
| K1 | Kingston, fiche technique NV3 | https://www.kingston.com/datasheets/SNV3S_en.pdf |
| N1 | NVIDIA, famille GeForce RTX 5060 | https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5060-family/ |
| G1 | MSI, fiche RTX 5060 Ti 8G SHADOW 2X OC PLUS (variante voisine) | https://storage-asset.msi.com/datasheet/vga/hk/GeForce-RTX-5060-Ti-8G-SHADOW-2X-OC-PLUS.pdf |
| I1 | Intel, ATX PSU Design Guide, PS_ON# | https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/atx-version-3-0-multi-rail-desktop-platform-power-supply-design-guide/2.0/2.01/ps-on-required/ |
| I2 | Intel, ATX PSU Design Guide, PWR_OK | https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/atx-version-3-0-multi-rail-desktop-platform-power-supply-design-guide/2.0/2.01/pwr-ok-required/ |
| I3 | Intel, PC Cooling | https://www.intel.com/content/www/us/en/gaming/resources/pc-cooling-the-importance-of-keeping-your-pc-cool.html |
| W1 | Microsoft Learn, Boot and UEFI | https://learn.microsoft.com/en-us/windows-hardware/drivers/bringup/boot-and-uefi |
| W2 | Microsoft, DirectStorage 1.1 Now Available | https://devblogs.microsoft.com/directx/directstorage-1-1-now-available/ |
| W3 | Microsoft Learn, WDDM Architecture | https://learn.microsoft.com/en-us/windows-hardware/drivers/display/windows-vista-and-later-display-driver-model-architecture |
| B-* | Best Buy Canada, données des fiches produit (marchand) | `https://www.bestbuy.ca/api/v2/json/product/<sku>?lang=en-CA` : boîtier 18906095, refroidisseur 19470673, mémoire 19774883, carte graphique 19271268 |

## 7. Ce qui manque

- Tous les prix Canada Computers et Amazon.ca.
- Fiche MSI du modèle exact de carte graphique ; page AMD du 7600X ; fiche Corsair du kit mémoire exact.
- Notice officielle du refroidisseur (contenu de la boîte).
- Emplacement d'usine des 3 ventilateurs ; présence d'un bouton de redémarrage ; type de pile ; hauteur des barrettes.

## 8. Questions pour le propriétaire

1. Le total Best Buy (2 017,90 $) tient avec **16 Go** de mémoire. 32 Go ajouteraient environ 280 à 490 $ (kits Corsair 6000 vus de 715 à 927 $). Garder 16 Go ?
2. La carte graphique choisie est épuisée chez Best Buy. La garder, ou prendre une carte en stock plus chère (les autres RTX 5060 Ti 8 Go vues sont affichées de 719,99 à 969,99 $, stock non vérifié) ?
3. Le boîtier est épuisé en ligne ; la version FRAME 4000D RS **ARGB** (CC-9011296-WW) est en stock à 154,99 $. Changer ?
4. Le refroidisseur est vendu par un tiers dont la fiche n'indique pas le numéro de pièce de Thermalright. Acceptable ?
5. Pouvez-vous relever vous-même les prix Canada Computers et Amazon.ca avec les liens ci-dessus, ou les laisser « indisponible » ?
