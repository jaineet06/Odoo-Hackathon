import { prisma } from "../../config/db.js";

export async function searchTags(search) {
  const q = search && String(search).trim();
  const where = q
    ? { name: { contains: q.toLowerCase(), mode: "insensitive" } }
    : {};

  const tags = await prisma.tag.findMany({
    where,
    orderBy: { posts: { _count: "desc" } },
    take: 20,
    include: { _count: { select: { posts: true } } },
  });

  return tags.map((t) => ({ name: t.name, count: t._count.posts }));
}
