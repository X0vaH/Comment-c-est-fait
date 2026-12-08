// SEUL module qui lit ou écrit UserVehicle. Chaque requête est filtrée par userId.
import { normalizeVin, validateVin } from "./vin.mjs";

export const MAX_VEHICLES = 20;
const FIELDS = { id: true, vin: true, nickname: true, configurationId: true, createdAt: true };

export class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Prisma ignore un filtre « undefined » : sans ce garde-fou, une requête sans userId verrait tout.
function owner(userId) {
  if (typeof userId !== "string" || !userId) throw new Error("userId obligatoire.");
  return userId;
}

export const listVehicles = async (prisma, userId) =>
  prisma.userVehicle.findMany({ where: { userId: owner(userId) }, select: FIELDS, orderBy: { createdAt: "asc" } });

export async function addVehicle(prisma, userId, input) {
  owner(userId);
  const { vin, nickname = null, configurationId = null } = input ?? {};
  if (typeof vin !== "string" || vin.length > 40) throw new InputError("NIV attendu.");
  const { valid, error } = validateVin(vin);
  if (!valid) throw new InputError(error);
  if (nickname !== null && (typeof nickname !== "string" || nickname.length > 50)) throw new InputError("Surnom : 50 caractères au plus.");
  if (configurationId !== null) {
    const known = typeof configurationId === "string" && (await prisma.configuration.findUnique({ where: { id: configurationId } }));
    if (!known) throw new InputError("Configuration inconnue.");
  }
  if ((await prisma.userVehicle.count({ where: { userId } })) >= MAX_VEHICLES) throw new InputError("Nombre maximal de véhicules atteint.", 409);
  try {
    return await prisma.userVehicle.create({
      data: { userId, vin: normalizeVin(vin), nickname: nickname?.trim() || null, configurationId },
      select: FIELDS,
    });
  } catch (e) {
    if (e.code === "P2002") throw new InputError("Ce véhicule est déjà enregistré.", 409);
    throw e;
  }
}

// Faux si le véhicule n'existe pas OU appartient à quelqu'un d'autre (indiscernables).
export async function deleteVehicle(prisma, userId, id) {
  const where = { userId: owner(userId), id };
  if (typeof id !== "string" || !id || id.length > 64) throw new InputError("Identifiant de véhicule attendu.");
  const { count } = await prisma.userVehicle.deleteMany({ where });
  return count === 1;
}
