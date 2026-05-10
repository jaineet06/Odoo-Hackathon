import { prisma } from "../config/db.js";
import { getBudgetSummaryForTripEntity } from "./budget.service.js";
import { sendEmail } from "../config/brevo.js";
import { tripCreatedEmail } from "../utils/emailTemplates.js";

export async function listTrips(userId) {
  return prisma.trip.findMany({
    where: { userId },
    orderBy: { startDate: "desc" },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          activities: {
            include: { activity: true },
          },
        },
      },
    },
  });
}

export async function createTrip(userId, payload) {
  const trip = await prisma.trip.create({
    data: {
      name: payload.name,
      description: payload.description ?? null,
      startDate: new Date(payload.startDate),
      endDate: new Date(payload.endDate),
      coverImage: payload.coverImage ?? null,
      isPublic: Boolean(payload.isPublic),
      userId,
    },
  });
  const owner = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true },
  });
  if (owner?.email) {
    const mail = tripCreatedEmail(owner.name, trip.name, trip.startDate, []);
    void sendEmail(owner.email, mail.subject, mail.html);
  }
  return trip;
}

export async function assertTripOwner(tripId, userId) {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, userId },
  });
  if (!trip) {
    const err = new Error("Trip not found or access denied");
    err.statusCode = 404;
    throw err;
  }
  return trip;
}

export async function getTripForOwner(userId, tripId, userRole) {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          activities: {
            include: {
              activity: true,
            },
          },
        },
      },
      packingItems: true,
      notes: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!trip) {
    const err = new Error("Trip not found");
    err.statusCode = 404;
    throw err;
  }
  if (trip.userId !== userId) {
    if (userRole === "ADMIN") {
      const err = new Error("Admins cannot view individual user trip pages");
      err.statusCode = 403;
      throw err;
    }
    const err = new Error("Trip not found");
    err.statusCode = 404;
    throw err;
  }
  const budgetSummary = await getBudgetSummaryForTripEntity(trip);
  return { ...trip, budgetSummary };
}

export async function getPublicTrip(tripId) {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, isPublic: true },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          city: true,
          activities: {
            include: {
              activity: true,
            },
          },
        },
      },
    },
  });
  if (!trip) {
    const err = new Error("Trip not found or not public");
    err.statusCode = 404;
    throw err;
  }
  const budgetSummary = await getBudgetSummaryForTripEntity(trip);
  return { ...trip, budgetSummary };
}

export async function updateTrip(userId, tripId, payload) {
  await assertTripOwner(tripId, userId);
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.description !== undefined) data.description = payload.description;
  if (payload.startDate !== undefined) data.startDate = new Date(payload.startDate);
  if (payload.endDate !== undefined) data.endDate = new Date(payload.endDate);
  if (payload.coverImage !== undefined) data.coverImage = payload.coverImage;
  if (payload.isPublic !== undefined) data.isPublic = Boolean(payload.isPublic);

  return prisma.trip.update({
    where: { id: tripId },
    data,
  });
}

export async function deleteTrip(userId, tripId) {
  await assertTripOwner(tripId, userId);
  await prisma.trip.delete({ where: { id: tripId } });
  return { ok: true };
}

export async function cloneTripToUser(sourceTripId, targetUserId) {
  const source = await prisma.trip.findFirst({
    where: { id: sourceTripId, isPublic: true },
    include: {
      stops: {
        orderBy: { order: "asc" },
        include: {
          activities: true,
        },
      },
      packingItems: true,
      notes: true,
    },
  });
  if (!source) {
    const err = new Error("Trip not found or not public");
    err.statusCode = 404;
    throw err;
  }

  const newTrip = await prisma.$transaction(async (tx) => {
    const trip = await tx.trip.create({
      data: {
        name: `${source.name} (copy)`,
        description: source.description,
        startDate: source.startDate,
        endDate: source.endDate,
        coverImage: source.coverImage,
        isPublic: false,
        userId: targetUserId,
      },
    });

    const stopIdMap = new Map();

    for (const stop of source.stops) {
      const ns = await tx.stop.create({
        data: {
          tripId: trip.id,
          cityId: stop.cityId,
          arrivalDate: stop.arrivalDate,
          departureDate: stop.departureDate,
          order: stop.order,
        },
      });
      stopIdMap.set(stop.id, ns.id);

      for (const sa of stop.activities) {
        await tx.stopActivity.create({
          data: {
            stopId: ns.id,
            activityId: sa.activityId,
            scheduledAt: sa.scheduledAt,
            notes: sa.notes,
          },
        });
      }
    }

    for (const item of source.packingItems) {
      await tx.packingItem.create({
        data: {
          tripId: trip.id,
          name: item.name,
          category: item.category,
          isPacked: false,
        },
      });
    }

    for (const note of source.notes) {
      const mappedStopId =
        note.stopId != null && stopIdMap.has(note.stopId)
          ? stopIdMap.get(note.stopId)
          : null;
      await tx.note.create({
        data: {
          tripId: trip.id,
          stopId: mappedStopId,
          content: note.content,
        },
      });
    }

    return trip;
  });

  return newTrip;
}
