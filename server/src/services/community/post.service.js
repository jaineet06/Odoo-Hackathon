import { prisma } from "../../config/db.js";

const authorSelect = {
  id: true,
  name: true,
  avatar: true,
  location: true,
  city: true,
  country: true,
};

function tripSummary(trip) {
  if (!trip) return null;
  return {
    id: trip.id,
    name: trip.name,
    startDate: trip.startDate,
    endDate: trip.endDate,
    coverImage: trip.coverImage,
    isPublic: trip.isPublic,
  };
}

async function ensureTags(tagNames) {
  const normalized = [...new Set((tagNames || []).map((t) => String(t).trim().replace(/^#/, "")).filter(Boolean))].slice(
    0,
    20,
  );
  const tags = [];
  for (const name of normalized) {
    const tag = await prisma.tag.upsert({
      where: { name: name.toLowerCase() },
      create: { name: name.toLowerCase() },
      update: {},
    });
    tags.push(tag);
  }
  return tags;
}

async function getCategoryCounts() {
  const grouped = await prisma.post.groupBy({
    by: ["category"],
    _count: { id: true },
  });
  const counts = { ALL: 0 };
  for (const g of grouped) {
    counts[g.category] = g._count.id;
    counts.ALL += g._count.id;
  }
  return counts;
}

export async function listPosts(query, viewerId) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;
  const { category, search, tag, userId, sort } = query;

  const where = {};

  if (category && category !== "ALL" && category !== "") {
    where.category = category;
  }

  if (userId) {
    where.userId = Number(userId);
  }

  if (search && String(search).trim()) {
    const s = String(search).trim();
    where.OR = [
      { title: { contains: s, mode: "insensitive" } },
      { content: { contains: s, mode: "insensitive" } },
      { tags: { some: { tag: { name: { contains: s, mode: "insensitive" } } } } },
    ];
  }

  if (tag && String(tag).trim()) {
    const tn = String(tag).trim().replace(/^#/, "").toLowerCase();
    where.tags = { some: { tag: { name: tn } } };
  }

  const orderBy = [];
  if (sort === "popular") {
    orderBy.push({ likes: { _count: "desc" } });
    orderBy.push({ createdAt: "desc" });
  } else if (sort === "trending") {
    orderBy.push({ views: "desc" });
    orderBy.push({ likes: { _count: "desc" } });
    orderBy.push({ createdAt: "desc" });
  } else {
    orderBy.push({ createdAt: "desc" });
  }

  const [total, posts, categoryCounts] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        user: { select: authorSelect },
        trip: { select: { id: true, name: true, startDate: true, endDate: true, coverImage: true, isPublic: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    getCategoryCounts(),
  ]);

  let likedSet = new Set();
  let followingSet = new Set();
  if (viewerId && posts.length) {
    const postIds = posts.map((p) => p.id);
    const authorIds = [...new Set(posts.map((p) => p.userId))];
    const [likes, follows] = await Promise.all([
      prisma.postLike.findMany({
        where: { userId: viewerId, postId: { in: postIds } },
        select: { postId: true },
      }),
      prisma.follow.findMany({
        where: { followerId: viewerId, followingId: { in: authorIds } },
        select: { followingId: true },
      }),
    ]);
    likedSet = new Set(likes.map((l) => l.postId));
    followingSet = new Set(follows.map((f) => f.followingId));
  }

  const enriched = posts.map((p) => ({
    id: p.id,
    title: p.title,
    content: p.content,
    category: p.category,
    coverImage: p.coverImage,
    tripId: p.tripId,
    views: p.views,
    isPinned: p.isPinned,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    author: p.user,
    likeCount: p._count.likes,
    commentCount: p._count.comments,
    isLiked: likedSet.has(p.id),
    isFollowingAuthor: viewerId ? followingSet.has(p.userId) : false,
    tags: p.tags.map((pt) => pt.tag.name),
    tripSummary: tripSummary(p.trip),
  }));

  return {
    posts: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
    categoryCounts,
  };
}

export async function createPost(userId, body) {
  const { title, content, category, coverImage, tripId, tags: tagInput } = body;

  if (tripId != null) {
    const trip = await prisma.trip.findUnique({ where: { id: Number(tripId) } });
    if (!trip || trip.userId !== userId) {
      const err = new Error("Invalid trip link");
      err.statusCode = 400;
      throw err;
    }
  }

  const tagRecords = await ensureTags(tagInput);

  const post = await prisma.post.create({
    data: {
      title: String(title).trim(),
      content: String(content),
      category,
      coverImage: coverImage || null,
      userId,
      tripId: tripId != null ? Number(tripId) : null,
      tags: {
        create: tagRecords.map((t) => ({ tagId: t.id })),
      },
    },
    include: {
      user: { select: authorSelect },
      trip: { select: { id: true, name: true, startDate: true, endDate: true, coverImage: true, isPublic: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return formatPostDetail(post, userId, { isLiked: false, isFollowingAuthor: false });
}

function formatPostDetail(p, viewerId, { isLiked, isFollowingAuthor }) {
  return {
    id: p.id,
    title: p.title,
    content: p.content,
    category: p.category,
    coverImage: p.coverImage,
    tripId: p.tripId,
    views: p.views,
    isPinned: p.isPinned,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    author: p.user,
    likeCount: p._count?.likes ?? 0,
    commentCount: p._count?.comments ?? 0,
    isLiked,
    isFollowingAuthor,
    tags: (p.tags || []).map((pt) => (pt.tag ? pt.tag.name : pt.name)).filter(Boolean),
    tripSummary: tripSummary(p.trip),
  };
}

export async function loadPostWithoutIncrement(postId, viewerId) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      user: { select: { ...authorSelect, bio: true } },
      trip: { select: { id: true, name: true, startDate: true, endDate: true, coverImage: true, isPublic: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }
  let isLiked = false;
  let isFollowingAuthor = false;
  if (viewerId) {
    const [like, follow] = await Promise.all([
      prisma.postLike.findUnique({
        where: { userId_postId: { userId: viewerId, postId } },
      }),
      prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: viewerId, followingId: post.userId } },
      }),
    ]);
    isLiked = Boolean(like);
    isFollowingAuthor = Boolean(follow);
  }
  return formatPostDetail(post, viewerId, { isLiked, isFollowingAuthor });
}

export async function getPostById(postId, viewerId) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      user: { select: { ...authorSelect, bio: true } },
      trip: { select: { id: true, name: true, startDate: true, endDate: true, coverImage: true, isPublic: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }

  await prisma.post.update({
    where: { id: postId },
    data: { views: { increment: 1 } },
  });
  post.views += 1;

  let isLiked = false;
  let isFollowingAuthor = false;
  if (viewerId) {
    const [like, follow] = await Promise.all([
      prisma.postLike.findUnique({
        where: { userId_postId: { userId: viewerId, postId } },
      }),
      prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: viewerId, followingId: post.userId } },
      }),
    ]);
    isLiked = Boolean(like);
    isFollowingAuthor = Boolean(follow);
  }

  return formatPostDetail(post, viewerId, { isLiked, isFollowingAuthor });
}

export async function updatePost(userId, role, postId, body) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }
  if (post.userId !== userId && role !== "ADMIN") {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }

  const { title, content, category, coverImage, tripId, tags: tagInput } = body;

  if (tripId !== undefined && tripId !== null && tripId !== "") {
    const trip = await prisma.trip.findUnique({ where: { id: Number(tripId) } });
    if (!trip || trip.userId !== post.userId) {
      const err = new Error("Invalid trip link");
      err.statusCode = 400;
      throw err;
    }
  }

  const data = {};
  if (title !== undefined) data.title = String(title).trim();
  if (content !== undefined) data.content = String(content);
  if (category !== undefined) data.category = category;
  if (coverImage !== undefined) data.coverImage = coverImage || null;
  if (tripId !== undefined) data.tripId = tripId == null || tripId === "" ? null : Number(tripId);

  await prisma.$transaction(async (tx) => {
    await tx.post.update({ where: { id: postId }, data });
    if (tagInput !== undefined) {
      await tx.postTag.deleteMany({ where: { postId } });
      const names = [
        ...new Set((tagInput || []).map((t) => String(t).trim().replace(/^#/, "").toLowerCase()).filter(Boolean)),
      ].slice(0, 20);
      for (const name of names) {
        const t = await tx.tag.upsert({
          where: { name },
          create: { name },
          update: {},
        });
        await tx.postTag.create({ data: { postId, tagId: t.id } });
      }
    }
  });

  return loadPostWithoutIncrement(postId, userId);
}

export async function deletePost(userId, role, postId) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }
  if (post.userId !== userId && role !== "ADMIN") {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
  await prisma.post.delete({ where: { id: postId } });
  return { deleted: true };
}

export async function togglePostLike(userId, postId) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }

  const existing = await prisma.postLike.findUnique({
    where: { userId_postId: { userId, postId } },
  });

  if (existing) {
    await prisma.postLike.delete({ where: { userId_postId: { userId, postId } } });
  } else {
    await prisma.postLike.create({ data: { userId, postId } });
  }

  const likeCount = await prisma.postLike.count({ where: { postId } });
  return { liked: !existing, likeCount };
}

export async function getTrending(viewerId) {
  const since = new Date();
  since.setDate(since.getDate() - 14);

  const [tagRows, featuredPosts, activeUsers] = await Promise.all([
    prisma.postTag.groupBy({
      by: ["tagId"],
      _count: { postId: true },
      orderBy: { _count: { postId: "desc" } },
      take: 20,
    }),
    prisma.post.findMany({
      where: {
        OR: [{ isPinned: true }, { createdAt: { gte: since } }],
      },
      orderBy: [{ isPinned: "desc" }, { views: "desc" }, { likes: { _count: "desc" } }],
      take: 6,
      include: {
        user: { select: authorSelect },
        trip: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.user.findMany({
      where: { posts: { some: {} } },
      orderBy: { posts: { _count: "desc" } },
      take: 8,
      select: {
        id: true,
        name: true,
        avatar: true,
        location: true,
        _count: { select: { posts: true, followers: true } },
      },
    }),
  ]);

  const tagIds = tagRows.map((r) => r.tagId);
  const tags = await prisma.tag.findMany({ where: { id: { in: tagIds } } });
  const tagById = Object.fromEntries(tags.map((t) => [t.id, t]));

  const trendingTags = tagRows.slice(0, 8).map((r) => ({
    name: tagById[r.tagId]?.name || "",
    count: r._count.postId,
  }));

  let likedSet = new Set();
  if (viewerId && featuredPosts.length) {
    const likes = await prisma.postLike.findMany({
      where: { userId: viewerId, postId: { in: featuredPosts.map((p) => p.id) } },
      select: { postId: true },
    });
    likedSet = new Set(likes.map((l) => l.postId));
  }

  const featured = featuredPosts.slice(0, 3).map((p) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    coverImage: p.coverImage,
    likeCount: p._count.likes,
    commentCount: p._count.comments,
    isLiked: likedSet.has(p.id),
  }));

  let followingActive = new Set();
  if (viewerId && activeUsers.length) {
    const ids = activeUsers.slice(0, 5).map((u) => u.id);
    const rows = await prisma.follow.findMany({
      where: { followerId: viewerId, followingId: { in: ids } },
      select: { followingId: true },
    });
    followingActive = new Set(rows.map((r) => r.followingId));
  }

  const usersOut = activeUsers.slice(0, 5).map((u) => ({
    id: u.id,
    name: u.name,
    avatar: u.avatar,
    location: u.location,
    postCount: u._count.posts,
    followerCount: u._count.followers,
    isFollowing: viewerId ? followingActive.has(u.id) : false,
  }));

  return { trendingTags, featuredPosts: featured, activeUsers: usersOut };
}
