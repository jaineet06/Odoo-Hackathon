import { Router } from "express";
import { body, query } from "express-validator";
import * as activityController from "../controllers/activity.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/rbac.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.get(
  "/",
  [
    query("cityId").optional().isInt(),
    query("type").optional().isString(),
    query("search").optional().isString(),
  ],
  validate,
  activityController.searchActivities,
);

router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("name").trim().notEmpty(),
    body("cityId").isInt(),
    body("type").optional().isString(),
    body("description").optional({ nullable: true }),
    body("cost").optional().isFloat(),
    body("duration").optional().isInt(),
  ],
  validate,
  activityController.createActivity,
);

export default router;
