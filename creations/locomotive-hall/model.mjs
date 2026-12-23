// Locomotive GWR 4900 « Hall » no 5900 « Hinderton Hall », neuve (1931), avec tender de 4 000 gallons.
// Source de chaque valeur : data/research/locomotive-hall.md et SOURCES.md.
// Unités du dessin : 1 unité = 40 mm. x vers l'avant, y vers la gauche (côté montré), z vers le haut, rail à z = 0.

// Choix de dessin (pas des données, voir SOURCES.md) : positions en y (bandages 17..20,6 ; longerons ±13..14 ; bielles
// 22..25,8 ; tablier ±30), bogie et son entraxe, cylindres horizontaux à x 175, tablier z 36,5, axe de chaudière z 64,8,
// contours du foyer, de la boîte à fumée, de l'abri et du tender.
export const SIZE = { length: 480, width: 68, height: 100 }; // tampons à x = ±240
export const CAMERA = { azimuth: 63, elevation: 22 };

// Animation (constantes recopiées dans la page). Les cotes marquées « choix » ne sont pas des données de la machine.
export const MOTION = {
  slow: 14, // ralenti d'affichage
  crank: 9.525, // demi-course : course de 762 mm
  rod: 81, // bielle motrice (choix de dessin : longueur réelle introuvable)
  axle: 54.65, // essieu attaqué (choix de dessin : le 2e couplé)
  theta: -2.1817, // pose dessinée du maneton, côté gauche (-125°)
  drive: 22.86, // rayons de roue : motrices, bogie, tender
  bogie: 11.4,
  tender: 15.6,
  valve: 2.4, // demi-course du tiroir (course de 191 mm)
  phase: 2.0071, // calage du tiroir (115°) : simplifié
  rocker: 9.5, // bras du culbuteur (choix)
};

// wheel : angle de roue cumulé (rad), croissant en marche avant. Renvoie { clé: [dx, dz, angle] }, nul pour wheel = 0.
export function motion(wheel) {
  const M = MOTION;
  const t0 = M.theta;
  const t = M.theta - wheel;
  const r = M.crank;
  const cross = (a) => r * Math.cos(a) + Math.sqrt(M.rod * M.rod - (r * Math.sin(a)) ** 2);
  const lean = (a) => Math.asin((-r * Math.sin(a)) / M.rod);
  const dx = r * (Math.cos(t) - Math.cos(t0));
  const dz = r * (Math.sin(t) - Math.sin(t0));
  const valve = M.valve * (Math.sin(t + M.phase) - Math.sin(t0 + M.phase));
  const spin = (radius) => [0, 0, -wheel * (M.drive / radius)];
  return {
    drive1: spin(M.drive),
    drive2: spin(M.drive),
    drive3: spin(M.drive),
    bogie1: spin(M.bogie),
    bogie2: spin(M.bogie),
    tender1: spin(M.tender),
    tender2: spin(M.tender),
    tender3: spin(M.tender),
    coupling: [dx, dz, 0],
    conrod: [dx, dz, lean(t) - lean(t0)],
    crosshead: [cross(t) - cross(t0), 0, 0],
    valve: [valve, 0, 0],
    rocker: [0, 0, -valve / M.rocker],
  };
}

export const THROTTLE = "Régulateur";

export function drive(throttle) {
  const kmh = 129 * Math.max(0, Math.min(1, throttle)); // 80 mi/h
  const wheelRpm = (kmh * 1000) / 60 / (Math.PI * 1.829); // roue motrice de 1 829 mm
  return { kmh, wheelRpm, rpm: wheelRpm };
}

export function readout(state) {
  return `${Math.round(state.kmh)} km/h · ${Math.round(state.wheelRpm)} tr/min des roues motrices`;
}

export const FLOWS = [
  { name: "Charbon vers vapeur", note: "Principe général d'une chaudière de locomotive.", steps: [
    ["Le chauffeur pellette le charbon du tender jusqu'à la porte du foyer.", ["coal", "shovelPlate", "fireDoor", "fireCoal"]],
    ["Le charbon brûle sur la grille ; l'air primaire passe par le cendrier, l'air secondaire par la porte.", ["fire", "grate", "ashpan", "damper", "deflector"]],
    ["Les gaz chauds contournent la voûte en briques : le feu chauffe d'abord l'eau autour du foyer.", ["brickArch", "innerFirebox", "boilerWater"]],
    ["Ils filent ensuite dans les tubes et les gros tubes, au milieu de l'eau.", ["rearTubeplate", "tubes", "flues", "boilerWater"]],
    ["L'eau bout ; la vapeur s'accumule au-dessus de l'eau, sous 225 lbf/po².", ["boilerWater", "boilerShell", "safetyCasing"]],
  ] },
  { name: "Vapeur vers mouvement", note: "La longueur de la bielle motrice, l'essieu attaqué et le calage du tiroir sont des choix de dessin ; la disposition de la distribution est à vérifier.", steps: [
    ["Le mécanicien ouvre le régulateur : la vapeur passe dans le tuyau principal.", ["regulatorHandle", "regulatorRod", "regulatorValve", "mainSteamPipe"]],
    ["Le collecteur l'envoie dans les éléments du surchauffeur, puis vers les cylindres.", ["header", "elements", "steamPipes"]],
    ["Le tiroir cylindrique admet la vapeur d'un côté du piston, puis de l'autre.", ["valveChest", "pistonValve", "cylinder"]],
    ["Le piston pousse la tige et la crosse, guidée par les glissières.", ["piston", "pistonRings", "pistonRod", "crosshead", "slideBars"]],
    ["La bielle motrice fait tourner la roue ; les bielles d'accouplement entraînent les deux autres.", ["connectingRod", "crankPins", "couplingRods", "drivingWheels"]],
    ["La distribution Stephenson, entre les longerons, commande le tiroir par un culbuteur.", ["eccentricRods", "expansionLink", "weighshaft", "rocker", "valveRod"]],
  ] },
  { name: "Eau vers la chaudière", note: "L'emplacement des tuyaux et des injecteurs est schématique.", steps: [
    ["La caisse du tender se remplit à la grue, ou en roulant avec l'écope.", ["tank", "filler", "scoop", "scoopHandle"]],
    ["Les robinets ouvrent l'alimentation ; l'eau passe à la locomotive par des tuyaux souples.", ["waterCocks", "waterHose"]],
    ["Un jet de vapeur dans l'injecteur force l'eau contre la pression de la chaudière.", ["manifold", "injectors", "feedPipe"]],
    ["L'eau entre par le dessus et ruisselle sur des plateaux.", ["topFeed", "feedTrays", "boilerWater"]],
    ["Le tube de niveau, en cabine, montre ce qu'il reste au-dessus du ciel du foyer.", ["waterGauge", "fusiblePlugs"]],
  ] },
  { name: "Échappement et tirage", note: "Quatre coups d'échappement par tour de roue avec deux cylindres (à vérifier).", steps: [
    ["La vapeur usée quitte le cylindre par le conduit d'échappement.", ["cylinder", "exhaustPipe"]],
    ["La tuyère la lance vers le haut, dans la cheminée.", ["blastPipe", "petticoat", "chimney", "chimneyCap"]],
    ["Le jet entraîne les gaz et crée une dépression dans la boîte à fumée.", ["smokebox", "frontTubeplate"]],
    ["Cette dépression tire l'air à travers la grille et les tubes : plus la machine travaille, plus le feu est vif.", ["grate", "fire", "tubes", "flues"]],
    ["À l'arrêt, le souffleur entretient le tirage et évite le retour de flamme.", ["blowerValve", "blower"]],
  ] },
  { name: "Freinage", note: "Les roues qui portent des sabots sur la 5900 sont indisponibles : leur place est schématique.", steps: [
    ["Le vide dans la conduite générale garde les freins desserrés.", ["brakePipe", "vacuumGauge"]],
    ["L'éjecteur crée ce vide ; en marche, la pompe sur la crosse l'entretient.", ["ejector", "vacuumPump"]],
    ["Laisser entrer l'air, au robinet du mécanicien, serre les freins.", ["brakeValve", "brakeCylinder", "brakeRigging", "brakeBlocks"]],
    ["Le contrôle automatique sonne ou actionne une sirène selon la rampe posée dans la voie, et peut freiner.", ["atcShoe", "atcBox"]],
    ["Le tender a ses cylindres à vide, ses réservoirs et un frein à main pour l'arrêt.", ["tenderBrakeCylinders", "vacuumTanks", "handBrake"]],
  ] },
];

// Couleur vraie des pièces peintes (livrée proposée, à vérifier) ; acier nu, fonte et robinetterie : teintes choisies pour la lecture.
export const PAINT = {
  tank: "green", tenderSides: "green", cabSides: "green", cabFront: "green", boilerShell: "green", outerFirebox: "green", splashers: "green",
  tenderFrame: "black", tenderWheels: "black", drivingWheels: "black", bogieWheels: "black", counterweights: "black", frames: "black", stretchers: "black", bogieFrame: "black",
  springs: "black", tenderSprings: "black", axleboxes: "black", footplate: "black", nameplate: "black", steps: "black", buffers: "black", cabRoof: "black",
  smokebox: "black", ashpan: "black", damper: "black", deflector: "black", fireDoor: "black", shovelPlate: "black", flues: "black", grate: "black", smokeboxDoor: "black", chimney: "black", saddle: "black", cylinderBlock: "black", brakeBlocks: "black", sandboxes: "black", scoop: "black",
  bufferBeam: "red",
  chimneyCap: "copper", innerFirebox: "copper",
  safetyCasing: "brass", topFeed: "brass", whistles: "brass",
  fire: "fire", coal: "coal", fireCoal: "coal", brickArch: "brick",
  boilerWater: "water",
  tubes: "steel", stays: "steel", piston: "steel", pistonRings: "steel", pistonRod: "steel", pistonValve: "steel", valveRod: "steel", crosshead: "steel", slideBars: "steel", connectingRod: "steel", couplingRods: "steel", crankPins: "steel", header: "steel", steamPipes: "steel", blastPipe: "steel", petticoat: "steel", blower: "steel", elements: "steel", regulatorRod: "steel", mainSteamPipe: "steel", regulatorValve: "steel", handRails: "steel", regulatorHandle: "steel", reverser: "steel", handBrake: "steel", scoopHandle: "steel", rocker: "steel", eccentricRods: "steel", expansionLink: "steel", weighshaft: "steel", cylinderCovers: "steel", feedTrays: "steel", exhaustPipe: "steel",
  smokeboxLining: "iron", cylinder: "iron", valveChest: "iron", frontTubeplate: "iron", rearTubeplate: "iron", foundationRing: "iron", drainCocks: "iron", reversingRod: "iron", vacuumPump: "iron",
  filler: "black", ejector: "black", waterHose: "black", brakeCylinder: "black", brakeRigging: "black", brakePipe: "black", sandPipes: "black", drawbar: "black", coupling: "black", atcShoe: "black", atcBox: "black", tenderBrakeCylinders: "black", vacuumTanks: "black", bogiePivot: "black",
  manifold: "brass", pressureGauge: "brass", vacuumGauge: "brass", waterGauge: "brass", blowerValve: "brass", brakeValve: "brass", lubricator: "brass", injectors: "brass", waterCocks: "brass",
  feedPipe: "copper",
};

export const GEOMETRY = ["tender", "chassis", "roues", "mouvement", "chaudiere", "foyer", "fumee", "cabine"];

export const FIGURE = {
  title: "Locomotive GWR 5900 « Hinderton Hall » (1931)",
  corner: "GWR 4900 « Hall » · 4-6-0 · 1931",
  label: "Locomotive à vapeur GWR 5900 Hinderton Hall et son tender, en isométrique du côté gauche : chaudière, foyer, boîte à fumée et un cylindre ouverts en coupe, roues, bielles et piston",
  whole: "la locomotive entière",
  footprint: { x: -240, y: -36, w: 480, d: 72, r: 12 },
};
