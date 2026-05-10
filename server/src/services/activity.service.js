import { prisma } from "../config/db.js";
import { assertTripOwner } from "./trip.service.js";

export async function searchActivities({ cityId, type, search }) {
  const where = {};
  if (cityId) where.cityId = Number(cityId);
  if (type) where.type = type;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  return prisma.activity.findMany({
    where,
    include: { city: true },
    orderBy: [{ city: { name: "asc" } }, { name: "asc" }],
    take: 200,
  });
}

export async function listAllActivities() {
  return prisma.activity.findMany({
    include: { city: true },
    orderBy: [{ id: "desc" }],
  });
}

export async function createActivity(payload) {
  return prisma.activity.create({
    data: {
      name: payload.name,
      description: payload.description ?? null,
      type: payload.type || "SIGHTSEEING",
      cost: payload.cost != null ? Number(payload.cost) : 0,
      duration: payload.duration != null ? Number(payload.duration) : null,
      cityId: payload.cityId,
    },
    include: { city: true },
  });
}

export async function updateActivity(activityId, payload) {
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.description !== undefined) data.description = payload.description;
  if (payload.type !== undefined) data.type = payload.type;
  if (payload.cost !== undefined) data.cost = Number(payload.cost);
  if (payload.duration !== undefined) data.duration = payload.duration != null ? Number(payload.duration) : null;
  if (payload.cityId !== undefined) data.cityId = Number(payload.cityId);

  return prisma.activity.update({
    where: { id: activityId },
    data,
    include: { city: true },
  });
}

export async function deleteActivity(activityId) {
  await prisma.stopActivity.deleteMany({ where: { activityId } });
  await prisma.activity.delete({ where: { id: activityId } });
  return { ok: true };
}

export async function assertStopBelongsToUser(stopId, userId) {
  const stop = await prisma.stop.findFirst({
    where: { id: stopId },
    include: { trip: true },
  });
  if (!stop || stop.trip.userId !== userId) {
    const err = new Error("Stop not found or access denied");
    err.statusCode = 404;
    throw err;
  }
  return stop;
}

export async function listStopActivities(userId, stopId) {
  await assertStopBelongsToUser(stopId, userId);
  return prisma.stopActivity.findMany({
    where: { stopId },
    include: { activity: { include: { city: true } } },
    orderBy: { scheduledAt: "asc" },
  });
}

export async function addStopActivity(userId, stopId, payload) {
  await assertStopBelongsToUser(stopId, userId);
  return prisma.stopActivity.create({
    data: {
      stopId,
      activityId: payload.activityId,
      scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : null,
      notes: payload.notes ?? null,
    },
    include: {
      activity: { include: { city: true } },
    },
  });
}

export async function removeStopActivity(userId, stopId, stopActivityId) {
  await assertStopBelongsToUser(stopId, userId);
  const row = await prisma.stopActivity.findFirst({
    where: { id: stopActivityId, stopId },
  });
  if (!row) {
    const err = new Error("Activity link not found");
    err.statusCode = 404;
    throw err;
  }
  await prisma.stopActivity.delete({ where: { id: stopActivityId } });
  return { ok: true };
}
