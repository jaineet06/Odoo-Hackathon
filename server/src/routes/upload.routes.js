import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  uploadAvatar,
  uploadTripImage,
  avatarUploadMw,
  tripUploadMw,
} from "../controllers/upload.controller.js";

const router = Router();

// Avatar upload is intentionally public — it's called during registration
// before a token exists. Cloudinary itself validates the file type/size.
router.post("/avatar", avatarUploadMw, uploadAvatar);

// Trip cover image upload requires a logged-in user.
router.post("/trip", authenticate, tripUploadMw, uploadTripImage);

export default router;
