import { prisma } from "../../config/db.js";
import { sendEmail } from "../../config/brevo.js";
import { newFollowerEmail } from "../../utils/emailTemplates.js";

export async function toggleFollow(followerId, targetUserId) {
  const tid = Number(targetUserId);
  if (followerId === tid) {
    const err = new Error("Cannot follow yourself");
    err.statusCode = 400;
    throw err;
  }

  const target = await prisma.user.findUnique({ where: { id: tid } });
  if (!target || target.suspended) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId: tid } },
  });

  if (existing) {
    await prisma.follow.delete({
      where: { followerId_followingId: { followerId, followingId: tid } },
    });
  } else {
    await prisma.follow.create({
      data: { followerId, followingId: tid },
    });
    const [followed, follower] = await Promise.all([
      prisma.user.findUnique({
        where: { id: tid },
        select: { name: true, email: true },
      }),
      prisma.user.findUnique({
        where: { id: followerId },
        select: { name: true },
      }),
    ]);
    if (followed?.email && follower?.name) {
      const mail = newFollowerEmail(followed.name, follower.name);
      void sendEmail(followed.email, mail.subject, mail.html);
    }
  }

  const followerCount = await prisma.follow.count({ where: { followingId: tid } });
  return { following: !existing, followerCount };
}

export async function getUserPublicProfile(userId, viewerId) {
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      bio: true,
      location: true,
      city: true,
      country: true,
      createdAt: true,
      suspended: true,
    },
  });

  if (!row || row.suspended) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const { suspended: _s, email, ...rest } = row;
  const user = {
    ...rest,
    username: (email && email.split("@")[0]) || `traveler${row.id}`,
  };

  const [followerCount, followingCount, postCount, posts, publicTrips, isFollowing] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
    prisma.post.count({ where: { userId } }),
    prisma.post.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 24,
      include: {
        user: { select: { id: true, name: true, avatar: true, location: true } },
        trip: { select: { id: true, name: true, startDate: true, endDate: true, coverImage: true, isPublic: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.trip.findMany({
      where: { userId, isPublic: true },
      orderBy: { startDate: "desc" },
      take: 24,
      include: {
        stops: { include: { city: { select: { id: true, name: true, country: true } } } },
      },
    }),
    viewerId
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: viewerId, followingId: userId } },
        })
      : null,
  ]);

  let likedSet = new Set();
  if (viewerId && posts.length) {
    const likes = await prisma.postLike.findMany({
      where: { userId: viewerId, postId: { in: posts.map((p) => p.id) } },
      select: { postId: true },
    });
    likedSet = new Set(likes.map((l) => l.postId));
  }

  const postCards = posts.map((p) => ({
    id: p.id,
    title: p.title,
    content: p.content,
    category: p.category,
    coverImage: p.coverImage,
    tripId: p.tripId,
    views: p.views,
    createdAt: p.createdAt,
    author: p.user,
    likeCount: p._count.likes,
    commentCount: p._count.comments,
    isLiked: likedSet.has(p.id),
    isFollowingAuthor: Boolean(isFollowing),
    tags: p.tags.map((t) => t.tag.name),
    tripSummary: p.trip
      ? {
          id: p.trip.id,
          name: p.trip.name,
          startDate: p.trip.startDate,
          endDate: p.trip.endDate,
          coverImage: p.trip.coverImage,
          isPublic: p.trip.isPublic,
        }
      : null,
  }));

  return {
    user,
    followerCount,
    followingCount,
    postCount,
    isFollowing: Boolean(isFollowing),
    posts: postCards,
    publicTrips,
  };
}

export async function listFollowersPage(profileUserId, viewerId, page = 1, limit = 20) {
  const take = Math.min(Math.max(Number(limit) || 20, 1), 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const target = await prisma.user.findUnique({
    where: { id: profileUserId },
    select: { id: true, suspended: true },
  });
  if (!target || target.suspended) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const [total, rows] = await Promise.all([
    prisma.follow.count({ where: { followingId: profileUserId } }),
    prisma.follow.findMany({
      where: { followingId: profileUserId },
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        follower: {
          select: { id: true, name: true, avatar: true, location: true },
        },
      },
    }),
  ]);

  const ids = rows.map((r) => r.follower.id);
  let followingSet = new Set();
  if (viewerId && ids.length) {
    const existing = await prisma.follow.findMany({
      where: { followerId: viewerId, followingId: { in: ids } },
      select: { followingId: true },
    });
    followingSet = new Set(existing.map((e) => e.followingId));
  }

  const users = rows.map((r) => ({
    ...r.follower,
    isFollowing: followingSet.has(r.follower.id),
  }));

  return {
    users,
    pagination: {
      page: Math.max(Number(page) || 1, 1),
      limit: take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
    },
  };
}

export async function listFollowingPage(profileUserId, viewerId, page = 1, limit = 20) {
  const take = Math.min(Math.max(Number(limit) || 20, 1), 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const target = await prisma.user.findUnique({
    where: { id: profileUserId },
    select: { id: true, suspended: true },
  });
  if (!target || target.suspended) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const [total, rows] = await Promise.all([
    prisma.follow.count({ where: { followerId: profileUserId } }),
    prisma.follow.findMany({
      where: { followerId: profileUserId },
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        following: {
          select: { id: true, name: true, avatar: true, location: true },
        },
      },
    }),
  ]);

  const ids = rows.map((r) => r.following.id);
  let followingSet = new Set();
  if (viewerId && ids.length) {
    const existing = await prisma.follow.findMany({
      where: { followerId: viewerId, followingId: { in: ids } },
      select: { followingId: true },
    });
    followingSet = new Set(existing.map((e) => e.followingId));
  }

  const users = rows.map((r) => ({
    ...r.following,
    isFollowing: followingSet.has(r.following.id),
  }));

  return {
    users,
    pagination: {
      page: Math.max(Number(page) || 1, 1),
      limit: take,
      total,
      totalPages: Math.max(1, Math.ceil(total / take)),
    },
  };
}
