import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  uploadAvatar,
  uploadTripImage,
  avatarUploadMw,
  tripUploadMw,
} from "../controllers/upload.controller.js";

const router = Router();

router.use(authenticate);

router.post("/avatar", avatarUploadMw, uploadAvatar);
router.post("/trip", tripUploadMw, uploadTripImage);

export default router;
