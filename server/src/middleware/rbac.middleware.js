import { sendError } from "../utils/response.js";

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return sendError(res, "Admin access required", 403);
  }
  next();
}
