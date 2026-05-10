import { Router } from "express";
import { body } from "express-validator";
import * as stopController from "../controllers/stop.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get("/", stopController.listStops);

router.post(
  "/",
  [
    body("cityId").isInt(),
    body("arrivalDate").isISO8601(),
    body("departureDate").isISO8601(),
  ],
  validate,
  stopController.createStop,
);

router.put(
  "/reorder",
  [body("orderedIds").isArray({ min: 1 }), body("orderedIds.*").isInt()],
  validate,
  stopController.reorderStops,
);

router.put(
  "/:id",
  [
    body("cityId").optional().isInt(),
    body("arrivalDate").optional().isISO8601(),
    body("departureDate").optional().isISO8601(),
  ],
  validate,
  stopController.updateStop,
);

router.delete("/:id", stopController.deleteStop);

export default router;
