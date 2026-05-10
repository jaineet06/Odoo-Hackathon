import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { sendError } from "../utils/response.js";

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return sendError(res, "Authentication required", 401);
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        country: true,
        city: true,
        bio: true,
        location: true,
        suspended: true,
      },
    });
    if (!user) {
      return sendError(res, "User not found", 401);
    }
    if (user.suspended) {
      return sendError(res, "Account suspended", 403);
    }
    req.user = user;
    next();
  } catch {
    return sendError(res, "Invalid or expired token", 401);
  }
}

export async function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        country: true,
        city: true,
        bio: true,
        location: true,
        suspended: true,
      },
    });
    if (!user || user.suspended) {
      req.user = null;
    } else {
      req.user = user;
    }
    next();
  } catch {
    req.user = null;
    next();
  }
}
