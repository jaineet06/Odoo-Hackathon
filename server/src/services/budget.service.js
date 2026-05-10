import { prisma } from "../config/db.js";

function tripDayCount(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / 86400000) + 1;
  return Math.max(1, diffDays);
}

function dateKey(d) {
  return new Date(d).toISOString().slice(0, 10);
}

export async function getBudgetForTrip(tripId, userId) {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, userId },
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

  if (!trip) {
    const err = new Error("Trip not found");
    err.statusCode = 404;
    throw err;
  }

  const breakdown = {
    TRANSPORT: 0,
    STAY: 0,
    FOOD: 0,
    SIGHTSEEING: 0,
    ADVENTURE: 0,
    SHOPPING: 0,
    OTHER: 0,
  };

  let total = 0;
  const byStop = [];
  const dailySpend = {};
  const lineItems = [];

  for (const stop of trip.stops) {
    let stopTotal = 0;
    for (const sa of stop.activities) {
      const cost = Number(sa.activity.cost) || 0;
      const type = sa.activity.type;
      total += cost;
      stopTotal += cost;
      if (Object.prototype.hasOwnProperty.call(breakdown, type)) {
        breakdown[type] += cost;
      } else {
        breakdown.OTHER += cost;
      }

      const assignDate = sa.scheduledAt
        ? new Date(sa.scheduledAt)
        : new Date(stop.arrivalDate);
      const key = dateKey(assignDate);
      dailySpend[key] = (dailySpend[key] || 0) + cost;

      lineItems.push({
        category: type || "OTHER",
        activity: sa.activity.name,
        city: stop.city.name,
        date: key,
        cost,
      });
    }
    byStop.push({
      stopId: stop.id,
      cityName: stop.city.name,
      total: stopTotal,
    });
  }

  const days = tripDayCount(trip.startDate, trip.endDate);
  const avgPerDay = total / days;

  const threshold = avgPerDay * 1.35;
  const overBudgetDays = Object.entries(dailySpend)
    .filter(([, sum]) => sum > threshold)
    .map(([day]) => day)
    .sort();

  const sortedDayKeys = Object.keys(dailySpend).sort();
  let cumulative = 0;
  const dailyTimeline = sortedDayKeys.map((date) => {
    const amount = dailySpend[date] || 0;
    cumulative += amount;
    return { date, amount, cumulative };
  });

  const activitiesCount = lineItems.length;

  return {
    total,
    avgPerDay,
    breakdown,
    byStop,
    overBudgetDays,
    lineItems,
    dailyTimeline,
    activitiesCount,
    trip: {
      id: trip.id,
      name: trip.name,
      startDate: trip.startDate,
      endDate: trip.endDate,
    },
  };
}

export async function getBudgetSummaryForTripEntity(trip) {
  const breakdown = {
    TRANSPORT: 0,
    STAY: 0,
    FOOD: 0,
    SIGHTSEEING: 0,
    ADVENTURE: 0,
    SHOPPING: 0,
    OTHER: 0,
  };
  let total = 0;
  for (const stop of trip.stops || []) {
    for (const sa of stop.activities || []) {
      const cost = Number(sa.activity?.cost) || 0;
      const type = sa.activity?.type;
      total += cost;
      if (type && Object.prototype.hasOwnProperty.call(breakdown, type)) {
        breakdown[type] += cost;
      } else {
        breakdown.OTHER += cost;
      }
    }
  }
  const days = tripDayCount(trip.startDate, trip.endDate);
  return {
    total,
    avgPerDay: total / days,
    breakdown,
  };
}
