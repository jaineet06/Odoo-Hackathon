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

  console.error(err);
  const status = err.statusCode || err.status || 500;
  const message =
    status === 500 ? "Something went wrong. Please try again later." : err.message || "Error";
  return sendError(res, message, status);
}
