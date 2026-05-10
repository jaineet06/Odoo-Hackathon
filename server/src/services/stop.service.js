import { prisma } from "../config/db.js";
import { assertTripOwner } from "./trip.service.js";

export async function listStops(userId, tripId) {
  await assertTripOwner(tripId, userId);
  return prisma.stop.findMany({
    where: { tripId },
    orderBy: { order: "asc" },
    include: {
      city: true,
      activities: {
        include: { activity: true },
      },
    },
  });
}

export async function createStop(userId, tripId, payload) {
  await assertTripOwner(tripId, userId);
  const maxOrder = await prisma.stop.aggregate({
    where: { tripId },
    _max: { order: true },
  });
  const nextOrder = (maxOrder._max.order ?? -1) + 1;

  return prisma.stop.create({
    data: {
      tripId,
      cityId: payload.cityId,
      arrivalDate: new Date(payload.arrivalDate),
      departureDate: new Date(payload.departureDate),
      order: nextOrder,
    },
    include: {
      city: true,
    },
  });
}

export async function updateStop(userId, tripId, stopId, payload) {
  await assertTripOwner(tripId, userId);
  const stop = await prisma.stop.findFirst({
    where: { id: stopId, tripId },
  });
  if (!stop) {
    const err = new Error("Stop not found");
    err.statusCode = 404;
    throw err;
  }
  const data = {};
  if (payload.cityId !== undefined) data.cityId = payload.cityId;
  if (payload.arrivalDate !== undefined) data.arrivalDate = new Date(payload.arrivalDate);
  if (payload.departureDate !== undefined) data.departureDate = new Date(payload.departureDate);

  return prisma.stop.update({
    where: { id: stopId },
    data,
    include: {
      city: true,
      activities: { include: { activity: true } },
    },
  });
}

export async function deleteStop(userId, tripId, stopId) {
  await assertTripOwner(tripId, userId);
  const stop = await prisma.stop.findFirst({
    where: { id: stopId, tripId },
  });
  if (!stop) {
    const err = new Error("Stop not found");
    err.statusCode = 404;
    throw err;
  }
  await prisma.stop.delete({ where: { id: stopId } });
  return { ok: true };
}

export async function reorderStops(userId, tripId, orderedIds) {
  await assertTripOwner(tripId, userId);
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    const err = new Error("orderedIds must be a non-empty array");
    err.statusCode = 400;
    throw err;
  }

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.stop.updateMany({
        where: { id, tripId },
        data: { order: index },
      }),
    ),
  );

  return listStops(userId, tripId);
}
