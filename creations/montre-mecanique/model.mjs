// Montre à remontage manuel, mouvement ETA 6497-1, habillage générique sans marque, en vue éclatée.
// Source de chaque valeur : data/research/montre-mecanique.md et SOURCES.md.
// Unités du dessin : 1 unité = 0,2 mm (5 unités par mm). La montre est debout : son axe est y, le cadran regarde +y.
// Vu côté cadran : x vers 3 h (la couronne), z vers 12 h.

// Disposition en plan schématique (choix de dessin, en mm, centre à (0, 0) : [vers 3 h, vers 12 h]).
export const POS = {
  center: [0, 0],
  barrel: [5.5, 6.3],
  third: [-4.484, 3.397],
  second: [-8, 0],
  escape: [-6.898, -4.259],
  pallet: [-4.63, -6.048],
  balance: [0.5, -10.1],
};
export const AXIS = 152; // hauteur de l'axe des aiguilles, en unités

// Couches de la vue éclatée, de l'avant (+y) vers l'arrière (choix de dessin).
export const LAYER = { bezel: 705, glass: 677, hands: 422, dial: 392, motion: 180, plate: 100, train: -132, bridge: -292, winding: -340, case: -440, gasket: -478, back: -515 };

export const SIZE = { length: 150, width: 1050, height: 270 };
export const CAMERA = { azimuth: 54, elevation: 13 };

// Animation (constantes recopiées dans la page). wheel = phase du balancier : 2π = une oscillation = 2 alternances.
export const MOTION = {
  slow: 1, // pas de ralenti d'affichage : le curseur va jusqu'au temps réel
  amplitude: (270 * Math.PI) / 180, // ordre de grandeur usuel (à vérifier)
  lift: (44 * Math.PI) / 180, // angle de levée (ETA)
  step: (12 * Math.PI) / 180, // une demi-dent de la roue d'échappement de 15 dents
  fork: (5.5 * Math.PI) / 180, // débattement de l'ancre de part et d'autre (choix de dessin)
  // Dentures à vérifier (une source secondaire, cohérente par le calcul)
  teeth: { barrel: 96, centerPinion: 12, center: 80, thirdPinion: 10, third: 75, secondPinion: 10, second: 80, escapePinion: 8, cannon: 12, minute: 36, minutePinion: 10, hour: 40, setting: 20 }, // setting : renvois, nombre schématique
  probe: 2 * Math.PI * (9762.5 + 1 / 12), // pas de 1 h 05 min 05 s : la fiche d'une pièce mesure tout son tour (sheet.js)
};

// wheel : marche de la montre ; loose : même phase, plafonnée au temps réel pour l'échappement (en accéléré, il serait
// illisible). Renvoie { clé: [dx, dz, angle] }, nul pour wheel = 0. Angle positif : sens antihoraire vu côté cadran.
export function motion(wheel, loose = wheel) {
  const M = MOTION;
  const T = M.teeth;
  const swing = (phase) => M.amplitude * Math.sin(phase);
  const side = (phase) => (Math.round(phase / Math.PI) % 2 ? -1 : 1); // sens du balancier au passage au centre le plus proche
  const pass = (phase) => {
    const x = Math.max(0, Math.min(1, (side(phase) * swing(phase) + M.lift / 2) / M.lift));
    return x * x * (3 - 2 * x); // avance douce pendant l'angle de levée
  };
  const advance = (phase) => M.step * (Math.round(phase / Math.PI) + pass(phase) - 0.5);
  const fork = -side(loose) * M.fork * (2 * pass(loose) - 1);
  const second = (-advance(wheel) * T.escapePinion) / T.second;
  const third = (-second * T.secondPinion) / T.third;
  const center = (-third * T.thirdPinion) / T.center;
  const barrel = (-center * T.centerPinion) / T.barrel;
  const minute = (-center * T.cannon) / T.minute;
  const hour = (-minute * T.minutePinion) / T.hour;
  const setting = (-minute * T.minute) / T.setting;
  const spin = (a) => [0, 0, a];
  return {
    balance: spin(swing(loose)), hairspring: spin(swing(loose)), roller: spin(swing(loose)), pin: spin(swing(loose)),
    fork: spin(fork), pallets: spin(fork),
    escapeWheel: spin(advance(loose)), escapePinion: spin(advance(loose)),
    secondWheel: spin(second), secondPinion: spin(second), secondHand: spin(second),
    thirdWheel: spin(third), thirdPinion: spin(third),
    centerWheel: spin(center), centerPinion: spin(center), cannon: spin(center), minuteHand: spin(center),
    barrel: spin(barrel),
    minuteWheel: spin(minute), minutePinion: spin(minute), settingWheel: spin(setting), intermediateWheel: spin(-setting),
    hourWheel: spin(hour), hourHand: spin(hour),
  };
}

export const THROTTLE = "Vitesse";

// Première moitié du curseur : de l'arrêt au temps réel (2,5 Hz). Seconde moitié : temps accéléré, jusqu'à 1 h en 15 s.
export function drive(throttle) {
  const s = Math.max(0, Math.min(1, throttle));
  const speed = s <= 0.46 ? (s / 0.46) ** 3 : s < 0.54 ? 1 : 240 ** Math.sqrt((s - 0.54) / 0.46);
  return { speed, wheelRpm: 150 * speed, rpm: 150 * speed, ...(speed > 1 ? { freeRpm: 150 } : {}) };
}

// Heure affichée par les aiguilles (pose dessinée : 10 h 08 min 34 s) et allure.
export function readout({ speed }, wheel) {
  const t = Math.floor(10 * 3600 + 8 * 60 + 34 + wheel / (Math.PI * 5)) % 43200;
  const two = (n) => String(n).padStart(2, "0");
  const clock = `${Math.floor(t / 3600) || 12} h ${two(Math.floor(t / 60) % 60)} min ${two(t % 60)} s`;
  const times = (n) => (n < 10 ? n.toFixed(1).replace(".", ",") : Math.round(n).toLocaleString("fr-CA"));
  if (speed < 1e-5) return `${clock} · arrêtée`;
  if (speed < 0.95) return `${clock} · ralenti ${times(1 / speed)} fois`;
  return speed < 1.05 ? `${clock} · temps réel` : `${clock} · accéléré ${times(speed)} fois`;
}

export const FLOWS = [
  { name: "Du ressort aux aiguilles", note: "Pousser « Vitesse » au-delà du milieu pour accélérer le temps ; l'échappement reste alors montré à sa vitesse réelle. Vitesses calculées à partir de dentures à vérifier, disposition schématique.", steps: [
    ["Le ressort veut se dérouler et pousse le tambour denté du barillet : un tour en 8 h.", ["mainspring", "barrel"]],
    ["Le tambour entraîne le pignon et la roue de centre : un tour par heure.", ["barrel", "centerPinion", "centerWheel"]],
    ["La roue de centre mène la roue moyenne, qui mène la roue de seconde : un tour par minute.", ["centerWheel", "thirdPinion", "thirdWheel", "secondPinion", "secondWheel"]],
    ["L'échappement et le balancier libèrent ce rouage par petits pas réguliers : ils comptent le temps.", ["escapePinion", "escapeWheel", "palletFork", "pallets", "balance", "hairspring"]],
    ["Secondes : l'axe de la roue de seconde traverse la platine et le cadran et porte la petite aiguille.", ["secondWheel", "handAxes", "secondHand"]],
    ["Minutes : l'axe de la roue de centre porte la chaussée, et la chaussée porte la grande aiguille.", ["centerWheel", "handAxes", "cannonPinion", "minuteHand"]],
    ["Heures : la chaussée mène la roue de minuterie, dont le pignon mène la roue des heures, douze fois plus lente.", ["cannonPinion", "minuteWheel", "minutePinion", "hourWheel", "hourHand"]],
  ] },
  { name: "Remonter la montre", note: "Couronne poussée (position 1). Disposition en plan schématique, dentures à vérifier.", steps: [
    ["On tourne la couronne : la tige entraîne le pignon coulant, monté sur son carré.", ["crown", "stem", "slidingPinion"]],
    ["Le pignon coulant entraîne le pignon de remontoir, puis la roue de couronne sur sa bague.", ["windingPinion", "crownWheel", "crownRing", "crownScrew"]],
    ["La roue de couronne fait tourner le rochet, vissé sur l'arbre du barillet.", ["ratchet", "ratchetScrew", "barrelArbor"]],
    ["Le ressort moteur s'enroule dans le tambour ; son extrémité extérieure tient à la paroi.", ["mainspring", "barrel"]],
    ["Le cliquet, poussé par son ressort, saute de dent en dent et retient le rochet : c'est le « cric-cric ».", ["click", "clickSpring", "clickScrew"]],
  ] },
  { name: "Le tic-tac", note: "Ralentir avec le curseur pour voir les étapes. Le spiral tourne ici sans se déformer : en vrai, il se resserre et s'ouvre.", steps: [
    ["Repos : une dent appuie sur une palette, le rouage est arrêté, le balancier oscille librement.", ["escapeWheel", "pallets", "balance"]],
    ["Dégagement : la cheville du plateau entre dans la fourchette et fait basculer l'ancre.", ["roller", "impulsePin", "palletFork"]],
    ["Impulsion : la dent pousse la palette ; l'ancre pousse la cheville et relance le balancier.", ["escapeWheel", "pallets", "palletFork", "impulsePin"]],
    ["Chute : la roue avance jusqu'à ce qu'une autre dent tombe au repos sur l'autre palette : tic.", ["escapeWheel", "pallets"]],
    ["Le spiral ramène le balancier, et tout recommence dans l'autre sens : tac.", ["hairspring", "balance", "balanceStaff"]],
  ] },
  { name: "Régler la précision", note: "Principe général. La procédure de réglage d'ETA est indisponible.", steps: [
    ["Le balancier et le spiral fixent la durée de chaque oscillation.", ["balance", "hairspring"]],
    ["L'extrémité extérieure du spiral est tenue par le piton, sur le porte-piton.", ["studSupport", "stud"]],
    ["La raquette porte des goupilles qui encadrent le spiral : la déplacer change sa longueur active.", ["lowerIndex", "upperIndex"]],
    ["Spiral actif plus court : la montre avance. Plus long : elle retarde.", ["upperIndex", "hairspring"]],
    ["Tout cela est porté par le pont de balancier, avec son amortisseur.", ["balanceCock", "upperShock", "balanceScrew"]],
  ] },
  { name: "Mettre à l'heure", note: "Couronne tirée (position 2) : la figure reste en position 1 et ne simule pas la mise à l'heure.", steps: [
    ["On tire la couronne : la tige entraîne la tirette, que le sautoir retient.", ["crown", "stem", "settingLever", "jumper"]],
    ["La tirette fait basculer la bascule, qui fait glisser le pignon coulant.", ["yoke", "yokeSpring", "slidingPinion"]],
    ["Le pignon coulant quitte le pignon de remontoir et engrène avec les renvois.", ["slidingPinion", "intermediateWheel", "settingWheel"]],
    ["Les renvois font tourner la roue de minuterie.", ["minuteWheel", "minutePinion"]],
    ["La chaussée glisse à friction sur l'axe de centre : les aiguilles tournent sans forcer le rouage.", ["cannonPinion", "hourWheel", "minuteHand", "hourHand"]],
  ] },
];

// Couleurs (page.css, data-paint). Teintes du cadran, des aiguilles, du boîtier et du bracelet : choix de dessin.
export const PAINT = {
  glass: "glass", bezel: "steel", caseMiddle: "steel", lugs: "steel", springBars: "iron", strap: "leather", crown: "steel", crownTube: "steel", gasket: "black", caseBack: "steel",
  dial: "dial", subDial: "dial", hourHand: "blued", minuteHand: "blued", secondHand: "blued", dialFastener: "brass",
  cannonPinion: "steel", minuteWheel: "brass", minutePinion: "steel", hourWheel: "brass",
  stem: "steel", windingPinion: "steel", slidingPinion: "steel", settingLever: "steel", yoke: "steel", yokeSpring: "iron", settingWheel: "steel", intermediateWheel: "steel", jumper: "iron", settingScrew: "blued", jumperScrew: "blued",
  handAxes: "fire",
  mainPlate: "nickel", plateJewels: "ruby", lowerShock: "brass",
  barrel: "brass", mainspring: "iron", barrelArbor: "steel", barrelLid: "brass", centerWheel: "brass", centerPinion: "steel", thirdWheel: "brass", thirdPinion: "steel", secondWheel: "brass", secondPinion: "steel",
  escapeWheel: "steel", escapePinion: "steel", palletFork: "steel", pallets: "ruby", balance: "brass", balanceStaff: "steel", hairspring: "blued", roller: "steel", impulsePin: "ruby",
  barrelBridge: "nickel", trainBridge: "nickel", palletBridge: "nickel", balanceCock: "nickel", bridgeJewels: "ruby", upperShock: "brass", studSupport: "steel", stud: "blued", lowerIndex: "steel", upperIndex: "steel",
  balanceScrew: "blued", bridgeScrews: "blued", palletScrews: "blued", crownRing: "nickel", crownWheel: "steel", crownScrew: "blued", ratchet: "steel", ratchetScrew: "blued", click: "steel", clickSpring: "iron", clickScrew: "blued",
};

// Plusieurs éléments d'une même pièce (roue et son pivot, cornes, rubis, vis) : la fiche les garde tous.
export const WHOLE = Object.keys(PAINT);

export const GEOMETRY = ["habillage", "affichage", "minuterie", "platine", "rouage", "echappement", "ponts"];

export const FIGURE = {
  title: "Montre à remontage manuel, mouvement ETA 6497-1",
  corner: "ETA 6497-1 · schéma, dentures à vérifier",
  label: "Montre mécanique à remontage manuel en vue éclatée isométrique (disposition en plan schématique, dentures à vérifier) : glace, aiguilles, cadran, minuterie, platine, rouage, échappement et balancier, ponts, rochet, carrure à cornes et fond",
  whole: "la montre entière",
  footprint: { x: -112, y: -530, w: 224, d: 1245, r: 40 },
};
