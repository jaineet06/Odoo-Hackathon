import { prisma } from "../config/db.js";
import { assertTripOwner } from "./trip.service.js";

export async function listPacking(userId, tripId) {
  await assertTripOwner(tripId, userId);
  return prisma.packingItem.findMany({
    where: { tripId },
    orderBy: [{ category: "asc" }, { subCategory: "asc" }, { name: "asc" }],
  });
}

export async function addPackingItem(userId, tripId, payload) {
  await assertTripOwner(tripId, userId);
  return prisma.packingItem.create({
    data: {
      tripId,
      name: payload.name,
      category: payload.category || "OTHER",
      subCategory: payload.subCategory ?? null,
      isPacked: Boolean(payload.isPacked),
    },
  });
}

export async function updatePackingItem(userId, tripId, itemId, payload) {
  await assertTripOwner(tripId, userId);
  const item = await prisma.packingItem.findFirst({
    where: { id: itemId, tripId },
  });
  if (!item) {
    const err = new Error("Item not found");
    err.statusCode = 404;
    throw err;
  }
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.category !== undefined) data.category = payload.category;
  if (payload.subCategory !== undefined) data.subCategory = payload.subCategory;
  if (payload.isPacked !== undefined) data.isPacked = Boolean(payload.isPacked);

  return prisma.packingItem.update({
    where: { id: itemId },
    data,
  });
}

export async function bulkUpdatePacking(userId, tripId, ids, isPacked) {
  await assertTripOwner(tripId, userId);
  await prisma.packingItem.updateMany({
    where: { tripId, id: { in: ids } },
    data: { isPacked: Boolean(isPacked) },
  });
  return { ok: true };
}

export async function bulkDeletePacking(userId, tripId, ids) {
  await assertTripOwner(tripId, userId);
  await prisma.packingItem.deleteMany({
    where: { tripId, id: { in: ids } },
  });
  return { ok: true };
}

export async function deletePackingItem(userId, tripId, itemId) {
  await assertTripOwner(tripId, userId);
  const item = await prisma.packingItem.findFirst({
    where: { id: itemId, tripId },
  });
  if (!item) {
    const err = new Error("Item not found");
    err.statusCode = 404;
    throw err;
  }
  await prisma.packingItem.delete({ where: { id: itemId } });
  return { ok: true };
}

export async function resetAllPacking(userId, tripId) {
  await assertTripOwner(tripId, userId);
  await prisma.packingItem.updateMany({
    where: { tripId },
    data: { isPacked: false },
  });
  return { ok: true };
}
