// Tour de jeu ATX (Corsair FRAME 4000D RS ouverte). Source de chaque valeur : data/research/tour-gaming.md et SOURCES.md.
// Unités du dessin : 1 unité = 2 mm. x vers l'avant du boîtier, y vers le côté ouvert (vitre), z vers le haut.

export const SIZE = { length: 480, width: 190, height: 245 }; // tour et ce qui est posé autour
export const CAMERA = { azimuth: 62, elevation: 24 }; // bas et de côté : on regarde dans le boîtier ouvert

export const STORES = [["bestbuy", "Best Buy Canada", "bestbuy.ca"], ["canadacomputers", "Canada Computers", "canadacomputers.com"], ["amazon", "Amazon.ca", "amazon.ca"]];

// Les pièces à acheter (une fiche avec « shops » chacune), dans l'ordre du montage.
export const BUY = ["chassis", "mobo", "cpu", "cooler", "ram", "gpu", "ssd", "psu"];

// Parcours : chaque étape allume ses pièces dans le dessin.
export const FLOWS = [
  { name: "Démarrage", note: "L'ordre interne détaillé du microprogramme (réglage de la mémoire, etc.) n'est pas disponible.", steps: [
    ["Le bloc branché fournit déjà un +5 V de veille.", ["outlet", "cord", "psuInlet", "psu"]],
    ["Le bouton de façade envoie une demande à la carte mère par le connecteur JFP1.", ["powerButton", "frontWires", "frontHeaders"]],
    ["La carte met le signal PS_ON# à l'état bas : le bloc allume ses tensions, puis signale PWR_OK.", ["cable24", "atx24", "psu"]],
    ["Le microprogramme UEFI démarre, avec les réglages gardés grâce à la pile.", ["bios", "battery", "cpu"]],
    ["Vérification du matériel : les DEL CPU, DRAM, VGA et BOOT montrent où ça bloque.", ["debugLed", "cpu", "ram", "gpu"]],
    ["L'UEFI lance le gestionnaire de démarrage de Windows, lu sur le SSD (Windows n'est pas compris).", ["ssd", "ram", "cpu"]],
  ] },
  { name: "Données en jeu", note: "Les étapes du clavier et de l'image sont du fonctionnement général, sans source dédiée.", steps: [
    ["Chargement : les fichiers du jeu partent du SSD vers le processeur et la mémoire vive.", ["ssd", "cpu", "ram"]],
    ["Les données graphiques sont copiées par PCIe dans la mémoire de la carte graphique.", ["pcie1", "gpu"]],
    ["Clavier et souris arrivent par USB ; le processeur calcule la logique avec la mémoire vive.", ["keyboard", "usbLine", "ioPorts", "cpu", "ram"]],
    ["Le jeu parle à Direct3D, au pilote puis à Windows, qui transmettent le travail à la carte.", ["cpu", "pcie1", "gpu"]],
    ["La carte calcule l'image et l'envoie à l'écran par DisplayPort ou HDMI, depuis ses propres sorties.", ["gpu", "gpuBracket", "dpCable", "monitor"]],
    ["Son et réseau passent par le codec audio, la puce réseau ou le module Wi-Fi de la carte mère.", ["audioChip", "lanChip", "wifi", "antennas"]],
  ] },
  { name: "Courant", note: "La part fournie par la fente PCIe et le détail des régulateurs sont à vérifier.", steps: [
    ["La prise murale donne le courant alternatif au bloc par le cordon.", ["outlet", "cord", "psuInlet"]],
    ["Le bloc de 750 W le transforme en tensions continues.", ["psu", "psuFan"]],
    ["Le câble 24 broches alimente la carte mère, qui sert la mémoire, le SSD et les ventilateurs.", ["cable24", "atx24", "mobo"]],
    ["Le câble EPS 8 broches alimente le processeur à travers les régulateurs de tension.", ["cableCpu", "eps", "vrm", "cpu"]],
    ["La carte graphique reçoit son câble 8 broches, en plus de la fente.", ["cableGpu", "gpu", "pcie1"]],
    ["Repère : 105 W (TDP du processeur) + 180 W (carte graphique) = 285 W annoncés, hors autres pièces.", ["cpu", "gpu", "psu"]],
  ] },
  { name: "Air et chaleur", note: "Le sens et la place des ventilateurs sont un choix de montage : la répartition d'usine n'est pas publiée.", steps: [
    ["L'air frais entre par la façade ajourée, son filtre et les deux ventilateurs avant.", ["frontPanel", "filters", "fanFront"]],
    ["Processeur : la chaleur passe du capot à la pâte, puis à la base de cuivre.", ["cpu", "paste", "coolerBase"]],
    ["Les caloducs la montent dans les deux tours d'ailettes, que les ventilateurs balaient vers l'arrière.", ["heatpipes", "cooler", "coolerFans"]],
    ["La carte graphique souffle sur son propre radiateur.", ["gpuFans", "gpuSink"]],
    ["Le SSD cède sa chaleur au coussinet et au dissipateur de la carte mère.", ["ssd", "m2Shield"]],
    ["L'air chaud sort par le ventilateur arrière ; le bloc respire à part, par le dessous.", ["fanRear", "psuFan", "filters"]],
  ] },
  { name: "Branchements", note: "Aucun câble de données SATA dans ce montage. Les câbles qui passent derrière le plateau ne sont pas visibles de ce côté.", steps: [
    ["Bloc vers carte mère : 24 broches, et EPS 8 broches en haut.", ["cable24", "atx24", "cableCpu", "eps"]],
    ["Bloc vers carte graphique : câble PCIe 8 broches.", ["cableGpu", "gpu", "psu"]],
    ["Enfichés dans la carte mère : processeur, mémoire (A2 et B2), carte graphique (PCI_E1), SSD (M2_1).", ["socket", "cpu", "dimmSlots", "ram", "pcie1", "gpu", "ssd"]],
    ["Façade : bouton sur JFP1, USB-C sur JUSB1, USB-A sur JUSB2, casque sur JAUD1.", ["powerButton", "frontWires", "usbcCable", "usbCable", "audioCable", "frontHeaders", "frontPorts"]],
    ["Ventilateurs : refroidisseur sur CPU_FAN1, ceux du boîtier chaînés vers un SYS_FAN.", ["coolerFans", "fanCables", "fanHeaders", "fanFront", "fanRear"]],
    ["Dehors : secteur au bloc, écran sur la carte graphique, clavier en USB, antennes à l'arrière.", ["cord", "dpCable", "monitor", "usbLine", "keyboard", "antennas"]],
  ] },
];

export const GEOMETRY = ["boitier", "carte", "refroidissement", "graphique", "courant", "dehors"];

export const FIGURE = {
  title: "Tour de jeu ATX, Ryzen 5 7600X et RTX 5060 Ti",
  corner: "Tour de jeu · ATX · AM5",
  label: "Tour d'ordinateur de jeu ouverte, en isométrique : carte mère, processeur, mémoire, carte graphique, SSD, bloc d'alimentation, ventilateurs et câbles",
  whole: "la tour entière",
  footprint: { x: -282, y: -140, w: 500, d: 240, r: 14 },
};
