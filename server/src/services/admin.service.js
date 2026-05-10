import { prisma } from "../config/db.js";

export async function getAdminStats() {
  const totalUsers = await prisma.user.count();
  const totalTrips = await prisma.trip.count();
  const totalActivities = await prisma.activity.count();

  const links = await prisma.stopActivity.findMany({
    select: {
      activity: { select: { cost: true } },
    },
  });
  const totalRevenue = links.reduce((sum, row) => sum + (Number(row.activity?.cost) || 0), 0);

  const topCitiesRaw = await prisma.stop.groupBy({
    by: ["cityId"],
    _count: { cityId: true },
    orderBy: { _count: { cityId: "desc" } },
    take: 5,
  });

  const cityIds = topCitiesRaw.map((r) => r.cityId);
  const cities = await prisma.city.findMany({
    where: { id: { in: cityIds } },
  });
  const cityMap = new Map(cities.map((c) => [c.id, c]));

  const topCities = topCitiesRaw.map((r) => ({
    ...cityMap.get(r.cityId),
    stopCount: r._count.cityId,
  }));

  const topActivities = await prisma.activity.findMany({
    orderBy: { id: "asc" },
    include: {
      city: { select: { name: true, country: true } },
    },
    take: 10,
  });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentTrips = await prisma.trip.findMany({
    where: { createdAt: { gte: thirtyDaysAgo } },
    select: { createdAt: true },
  });

  const tripsPerDayMap = {};
  for (const t of recentTrips) {
    const k = t.createdAt.toISOString().slice(0, 10);
    tripsPerDayMap[k] = (tripsPerDayMap[k] || 0) + 1;
  }
  const tripsPerDay = Object.entries(tripsPerDayMap)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });

  const userGrowthMap = {};
  let cumulative = 0;
  for (const u of users) {
    const k = u.createdAt.toISOString().slice(0, 10);
    cumulative += 1;
    userGrowthMap[k] = cumulative;
  }
  const userGrowth = Object.entries(userGrowthMap)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const mostPopularCity =
    topCities.length > 0
      ? await prisma.city.findUnique({
          where: { id: topCities[0].id },
        })
      : null;

  return {
    totalUsers,
    totalTrips,
    totalActivities,
    totalRevenue,
    mostPopularCity,
    topCities,
    topActivities,
    tripsPerDay,
    userGrowth,
  };
}

export async function listAdminUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      phone: true,
      suspended: true,
      createdAt: true,
      _count: { select: { trips: true } },
    },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar,
    phone: u.phone,
    suspended: u.suspended,
    createdAt: u.createdAt,
    tripCount: u._count.trips,
  }));
}

export async function suspendUser(userId, suspended) {
  await prisma.user.update({
    where: { id: userId },
    data: { suspended: Boolean(suspended) },
  });
  return { ok: true };
}

export async function deleteUserAdmin(targetUserId) {
  await prisma.user.delete({ where: { id: targetUserId } });
  return { ok: true };
}
