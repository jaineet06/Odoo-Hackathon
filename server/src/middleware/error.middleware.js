import { sendError } from "../utils/response.js";

export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const code = err.code || err.meta?.code;
  if (code === "P2002") {
    return sendError(res, "A record with this value already exists", 409);
  }
  if (code === "P2025") {
    return sendError(res, "Record not found", 404);
  }
  if (code === "P2003") {
    return sendError(res, "Related record constraint failed", 400);
  }
  if (err?.name === "PrismaClientInitializationError") {
    return sendError(
      res,
      "Database connection is not configured on server. Set DATABASE_URL in backend deployment.",
      503,
    );
  }
  if (err?.name === "PrismaClientRustPanicError") {
    return sendError(res, "Database engine error. Please retry in a moment.", 503);
  }
  if (err?.name === "PrismaClientValidationError") {
    return sendError(res, "Database query validation failed.", 500);
  }
  if (typeof err?.message === "string" && err.message.includes("JWT_SECRET")) {
    return sendError(
      res,
      "Server auth is not configured. Set JWT_SECRET in backend deployment.",
      503,
    );
  }

  console.error(err);
  const status = err.statusCode || err.status || 500;
  const message =
    status === 500 ? "Something went wrong. Please try again later." : err.message || "Error";
  return sendError(res, message, status);
}
