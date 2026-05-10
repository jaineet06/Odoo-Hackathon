import { prisma } from "../config/db.js";

export async function searchCities({ search, country, region, limit, sort }) {
  const and = [];
  if (search) {
    and.push({
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { country: { contains: search, mode: "insensitive" } },
      ],
    });
  }
  if (country) {
    and.push({ country: { contains: country, mode: "insensitive" } });
  }
  if (region) {
    and.push({ region: { contains: region, mode: "insensitive" } });
  }
  const where = and.length ? { AND: and } : {};

  const take = Math.min(Number(limit) || 100, 200);
  const orderBy =
    sort === "popularity"
      ? [{ popularity: "desc" }, { name: "asc" }]
      : [{ popularity: "desc" }, { name: "asc" }];

  return prisma.city.findMany({
    where,
    orderBy,
    take,
  });
}

export async function listAllCities() {
  return prisma.city.findMany({
    orderBy: [{ popularity: "desc" }, { name: "asc" }],
  });
}

export async function createCity(payload) {
  return prisma.city.create({
    data: {
      name: payload.name,
      country: payload.country,
      region: payload.region ?? null,
      costIndex: payload.costIndex != null ? Number(payload.costIndex) : 1,
      popularity: payload.popularity != null ? Number(payload.popularity) : 0,
      imageUrl: payload.imageUrl ?? null,
    },
  });
}

export async function updateCity(cityId, payload) {
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.country !== undefined) data.country = payload.country;
  if (payload.region !== undefined) data.region = payload.region;
  if (payload.costIndex !== undefined) data.costIndex = Number(payload.costIndex);
  if (payload.popularity !== undefined) data.popularity = Number(payload.popularity);
  if (payload.imageUrl !== undefined) data.imageUrl = payload.imageUrl;

  return prisma.city.update({
    where: { id: cityId },
    data,
  });
}

export async function deleteCity(cityId) {
  await prisma.city.delete({ where: { id: cityId } });
  return { ok: true };
}
