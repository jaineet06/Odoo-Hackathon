import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import {
  createUploadMiddleware,
  uploadBufferToCloudinary,
  hasCloudinary,
} from "../config/cloudinary.js";

export const avatarUploadMw = createUploadMiddleware("avatars", 2 * 1024 * 1024);
export const tripUploadMw = createUploadMiddleware("trips", 5 * 1024 * 1024);

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!hasCloudinary) {
    return sendError(res, "Image upload is not configured. Set CLOUDINARY_* env vars.", 503);
  }
  if (!req.file?.buffer) {
    return sendError(res, "No file uploaded", 400);
  }
  const url = await uploadBufferToCloudinary(req.file.buffer, "avatars", req.file.mimetype);
  return sendSuccess(res, { url });
});

export const uploadTripImage = asyncHandler(async (req, res) => {
  if (!hasCloudinary) {
    return sendError(res, "Image upload is not configured. Set CLOUDINARY_* env vars.", 503);
  }
  if (!req.file?.buffer) {
    return sendError(res, "No file uploaded", 400);
  }
  const url = await uploadBufferToCloudinary(req.file.buffer, "trips", req.file.mimetype);
  return sendSuccess(res, { url });
});
