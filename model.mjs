// Modèle vrai de la Subaru Impreza 2013 2.0i berline (GJ, moteur FB20, CVT Lineartronic).
// Unités du dessin : 1 unité = 10 mm. Toutes les valeurs affichées viennent d'ici.

export const CAR = {
  length: 458, // 4 580 mm
  width: 174, // 1 740 mm
  height: 146.5, // 1 465 mm
  wheelbase: 264.5, // 2 645 mm
  trackFront: 151, // 1 510 mm
  trackRear: 151.5, // 1 515 mm
  overhangFront: 92.5,
  clearance: 15, // garde au sol ~150 mm
  curbKg: 1375,
  fuelL: 54.88, // 54,88 L (14,5 gal US), Mitchell 1 ; le réservoir dessiné fait environ 54 L
};

export const ENGINE = {
  code: "FB20",
  cc: 1995,
  bore: 8.4, // 84.0 mm
  stroke: 9.0, // 90.0 mm
  rod: 13.0, // bielle, approximation au dessin
  compression: 10.5,
  hp: 148,
  hpRpm: 6200,
  torqueNm: 196,
  torqueRpm: 4200,
  idle: 750,
  redline: 6500,
  firing: [1, 3, 2, 4],
};

export const DRIVE = {
  cvtLow: 3.581,
  cvtHigh: 0.57,
  finalDrive: 3.9,
  split: "60/40", // AWD actif à embrayage multidisque (MP-T), répartition nominale
};

export const TIRE = { size: "205/55 R16", radius: 31.6, rim: 20.3, width: 20.5 }; // rayon 316 mm

// Capacités : seule source des quantités de fluides. Les fiches (src/parts/*.json) les reprennent mot pour mot.
// Source : Mitchell 1 ProDemand (capacités), « Fluid Capacities, 2013 Subaru Impreza Base 2.0L », printout du propriétaire.
export const CAPACITIES = {
  oilWithFilter: "4,82 L (5,1 pte US)", // 0W-20 synthétique, API SN/SM, ILSAC GF-4/GF-5
  oilTotal: "5,67 L",
  oilWithoutFilter: "4,63 L",
  coolantCvt: "8,23 L", // Subaru Super Coolant
  coolantManual: "7,76 L",
  cvtFluid: "12,16 L", // Subaru CVT oil for Lineartronic (CVTF), seulement le fluide prescrit ou un équivalent
  manualTransmission: "3,5 L", // 75W-90 GL-5
  frontDiff: "1,37 L", // 75W-90 GL-5
  rearDiff: "0,75 L", // 75W-90 GL-5
  refrigerant: "0,47 kg", // HFC-134a ; huile de compresseur PAG 100
  brakeFluid: "DOT 3 ou DOT 4 (FMVSS 116)", // même liquide pour l'embrayage
  fuel: "54,88 L (14,5 gal US)",
};

// Plan de conduite : un accélérateur t ∈ [0, 1] donne un régime et une vitesse,
// la CVT choisit le rapport qui les relie.
export function drive(t) {
  const kmh = 180 * t;
  const wheelRpm = (kmh * 1000) / 60 / (2 * Math.PI * (TIRE.radius / 100));
  let rpm = 800 + 2300 * t + 3100 * t ** 3;
  let ratio = wheelRpm > 0 ? rpm / (wheelRpm * DRIVE.finalDrive) : DRIVE.cvtLow;
  let slip = false;
  if (ratio > DRIVE.cvtLow) {
    ratio = DRIVE.cvtLow;
    rpm = Math.max(ENGINE.idle, ratio * DRIVE.finalDrive * wheelRpm);
    slip = true; // le convertisseur de couple glisse au démarrage
  }
  if (ratio < DRIVE.cvtHigh) {
    ratio = DRIVE.cvtHigh;
    rpm = ratio * DRIVE.finalDrive * wheelRpm;
  }
  return { kmh, rpm, ratio, wheelRpm, slip };
}

// Position de l'axe de piston depuis le vilebrequin (bielle-manivelle exacte).
export function pinOf(theta) {
  const r = ENGINE.stroke / 2;
  const L = ENGINE.rod;
  return r * Math.cos(theta) + Math.sqrt(L * L - r * r * Math.sin(theta) ** 2);
}

// Barres stabilisatrices (rayons en unités du dessin). Diamètres d'origine de la GJ 2.0i : avant ≈ 19 mm,
// arrière ≈ 15 mm (valeurs du cahier des charges ; pas de fiche Subaru publique trouvée — les kits
// de paliers Whiteline « 2008-2014 GE/GH/GP/GJ » indiquent 21 mm à l'avant selon finition, à confirmer
// au catalogue Subaru ou au pied à coulisse).
export const SWAY = { front: 0.95, rear: 0.75 }; // Ø 19 mm / Ø 15 mm
