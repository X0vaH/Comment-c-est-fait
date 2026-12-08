// Validation du NIV et motif sans numéro de série. Aucun message ne reprend le NIV.
const VALUES = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
const WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

export const normalizeVin = (input) => String(input ?? "").replace(/[\s-]/g, "").toUpperCase();

// Chiffre de contrôle nord-américain (position 9).
export function checkDigit(vin) {
  const sum = [...vin].reduce((s, c, i) => s + (VALUES[c] ?? Number(c)) * WEIGHTS[i], 0);
  return sum % 11 === 10 ? "X" : String(sum % 11);
}

export function validateVin(input) {
  const vin = normalizeVin(input);
  if (vin.length !== 17) return { valid: false, error: `Le NIV doit avoir 17 caractères (reçu : ${vin.length}).` };
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return { valid: false, error: "Le NIV contient un caractère interdit (I, O, Q ou symbole)." };
  if (checkDigit(vin) !== vin[8]) return { valid: false, error: "Chiffre de contrôle invalide : vérifie la saisie." };
  return { valid: true, error: null };
}

// Positions 1 à 8, '*', 10 et 11. Les positions 12 à 17 (série) sont abandonnées ici.
export function vinPattern(input) {
  const { valid, error } = validateVin(input);
  if (!valid) throw new Error(error);
  const vin = normalizeVin(input);
  return `${vin.slice(0, 8)}*${vin.slice(9, 11)}`;
}
