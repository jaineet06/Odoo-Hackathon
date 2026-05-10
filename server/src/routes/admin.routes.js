import { Router } from "express";
import { body } from "express-validator";
import * as adminController from "../controllers/admin.controller.js";
import * as cityController from "../controllers/city.controller.js";
import * as activityController from "../controllers/activity.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/rbac.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authenticate, requireAdmin);

router.get("/stats", adminController.getStats);
router.get("/users", adminController.listUsers);

router.patch(
  "/users/:id/suspend",
  [body("suspended").isBoolean()],
  validate,
  adminController.suspendUser,
);

router.delete("/users/:id", adminController.deleteUser);

router.get("/posts", adminController.listCommunityPosts);
router.delete("/posts/:id", adminController.deleteCommunityPost);
router.patch(
  "/posts/:id/pin",
  [body("isPinned").isBoolean()],
  validate,
  adminController.pinCommunityPost,
);

router.get("/cities", cityController.listAllCitiesAdmin);
router.put(
  "/cities/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("country").optional().trim().notEmpty(),
    body("region").optional({ nullable: true }),
    body("costIndex").optional().isFloat(),
    body("popularity").optional().isInt(),
    body("imageUrl").optional({ nullable: true }),
  ],
  validate,
  cityController.updateCityAdmin,
);
router.delete("/cities/:id", cityController.deleteCityAdmin);

router.get("/activities", activityController.listAllActivitiesAdmin);
router.put(
  "/activities/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("description").optional({ nullable: true }),
    body("type").optional().isString(),
    body("cost").optional().isFloat(),
    body("duration").optional().isInt(),
    body("cityId").optional().isInt(),
  ],
  validate,
  activityController.updateActivityAdmin,
);
router.delete("/activities/:id", activityController.deleteActivityAdmin);

export default router;
