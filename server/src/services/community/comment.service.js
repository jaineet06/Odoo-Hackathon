import { prisma } from "../../config/db.js";
import { sendEmail } from "../../config/brevo.js";
import { commentOnPostEmail, replyOnCommentEmail } from "../../utils/emailTemplates.js";

const authorSelect = {
  id: true,
  name: true,
  avatar: true,
  location: true,
};

function collectCommentIds(nodes, out = []) {
  for (const n of nodes) {
    out.push(n.id);
    if (n.replies?.length) collectCommentIds(n.replies, out);
  }
  return out;
}

function sortRepliesChronological(node) {
  if (!node.replies?.length) return;
  node.replies.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  for (const r of node.replies) sortRepliesChronological(r);
}

function buildCommentTree(rows) {
  const map = new Map();
  for (const row of rows) {
    map.set(row.id, { ...row, replies: [] });
  }
  const roots = [];
  for (const row of rows) {
    const node = map.get(row.id);
    if (row.parentId == null) {
      roots.push(node);
    } else {
      const parent = map.get(row.parentId);
      if (parent) parent.replies.push(node);
      else roots.push(node);
    }
  }
  roots.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  for (const r of roots) sortRepliesChronological(r);
  return roots;
}

function mapTreeToClient(nodes, liked) {
  return nodes.map((n) => ({
    id: n.id,
    content: n.content,
    userId: n.userId,
    postId: n.postId,
    parentId: n.parentId,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    author: n.user,
    likeCount: n._count.likes,
    isLiked: liked.has(n.id),
    replies: mapTreeToClient(n.replies || [], liked),
  }));
}

async function enrichTreeWithLikes(tree, viewerId) {
  const ids = collectCommentIds(tree);
  let liked = new Set();
  if (viewerId && ids.length) {
    const rows = await prisma.commentLike.findMany({
      where: { userId: viewerId, commentId: { in: ids } },
      select: { commentId: true },
    });
    liked = new Set(rows.map((r) => r.commentId));
  }
  return mapTreeToClient(tree, liked);
}

export async function listCommentsTree(postId, viewerId) {
  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }

  const rows = await prisma.comment.findMany({
    where: { postId },
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: authorSelect },
      _count: { select: { likes: true } },
    },
  });

  const tree = buildCommentTree(rows);
  return enrichTreeWithLikes(tree, viewerId);
}

export async function createComment(userId, postId, { content, parentId }) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });
  if (!post) {
    const err = new Error("Post not found");
    err.statusCode = 404;
    throw err;
  }

  let parentRow = null;
  if (parentId != null) {
    parentRow = await prisma.comment.findUnique({
      where: { id: Number(parentId) },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!parentRow || parentRow.postId !== postId) {
      const err = new Error("Invalid parent comment");
      err.statusCode = 400;
      throw err;
    }
  }

  const comment = await prisma.comment.create({
    data: {
      content: String(content).trim(),
      userId,
      postId,
      parentId: parentId != null ? Number(parentId) : null,
    },
    include: {
      user: { select: authorSelect },
      _count: { select: { likes: true } },
    },
  });

  const commenterName = comment.user?.name || "Someone";
  const preview = String(content).trim().slice(0, 400);

  if (!parentId && post.user && post.userId !== userId && post.user.email) {
    const mail = commentOnPostEmail(
      post.user.name,
      commenterName,
      post.title,
      preview,
      postId,
    );
    void sendEmail(post.user.email, mail.subject, mail.html);
  }

  if (parentRow && parentRow.user && parentRow.userId !== userId && parentRow.user.email) {
    const mail = replyOnCommentEmail(
      parentRow.user.name,
      commenterName,
      post.title,
      preview,
      postId,
    );
    void sendEmail(parentRow.user.email, mail.subject, mail.html);
  }

  return {
    id: comment.id,
    content: comment.content,
    userId: comment.userId,
    postId: comment.postId,
    parentId: comment.parentId,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    author: comment.user,
    likeCount: comment._count.likes,
    isLiked: false,
    replies: [],
  };
}

export async function updateComment(userId, role, commentId, content) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    const err = new Error("Comment not found");
    err.statusCode = 404;
    throw err;
  }
  if (comment.userId !== userId && role !== "ADMIN") {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: { content: String(content).trim() },
    include: {
      user: { select: authorSelect },
      _count: { select: { likes: true } },
    },
  });
  return {
    id: updated.id,
    content: updated.content,
    userId: updated.userId,
    postId: updated.postId,
    parentId: updated.parentId,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
    author: updated.user,
    likeCount: updated._count.likes,
    replies: [],
  };
}

export async function deleteComment(userId, role, commentId) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    const err = new Error("Comment not found");
    err.statusCode = 404;
    throw err;
  }
  if (comment.userId !== userId && role !== "ADMIN") {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    throw err;
  }
  await prisma.comment.delete({ where: { id: commentId } });
  return { deleted: true };
}

export async function toggleCommentLike(userId, commentId) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    const err = new Error("Comment not found");
    err.statusCode = 404;
    throw err;
  }

  const existing = await prisma.commentLike.findUnique({
    where: { userId_commentId: { userId, commentId } },
  });

  if (existing) {
    await prisma.commentLike.delete({ where: { userId_commentId: { userId, commentId } } });
  } else {
    await prisma.commentLike.create({ data: { userId, commentId } });
  }

  const likeCount = await prisma.commentLike.count({ where: { commentId } });
  return { liked: !existing, likeCount };
}
