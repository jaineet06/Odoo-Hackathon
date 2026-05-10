import { Router } from "express";
import { body } from "express-validator";
import * as activityController from "../controllers/activity.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get("/", activityController.listStopActivities);

router.post(
  "/",
  [
    body("activityId").isInt(),
    body("scheduledAt").optional({ nullable: true }).isISO8601(),
    body("notes").optional({ nullable: true }),
  ],
  validate,
  activityController.addStopActivity,
);

router.delete("/:id", activityController.removeStopActivity);

export default router;
