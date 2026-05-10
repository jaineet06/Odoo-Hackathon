import { Router } from "express";
import { body } from "express-validator";
import * as tripController from "../controllers/trip.controller.js";
import * as pdfController from "../controllers/pdf.controller.js";
import { authenticate, optionalAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.get("/public/:id", optionalAuth, tripController.getPublicTrip);

router.use(authenticate);

router.get("/", tripController.listTrips);

router.post(
  "/",
  [
    body("name").trim().notEmpty(),
    body("startDate").isISO8601(),
    body("endDate").isISO8601(),
    body("description").optional({ nullable: true }),
    body("coverImage").optional({ nullable: true }),
    body("isPublic").optional().isBoolean(),
  ],
  validate,
  tripController.createTrip,
);

router.post("/:id/clone", tripController.cloneTrip);

router.get("/:id/export/pdf", pdfController.exportTripPdf);

router.get("/:id", tripController.getTrip);

router.put(
  "/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("description").optional({ nullable: true }),
    body("startDate").optional().isISO8601(),
    body("endDate").optional().isISO8601(),
    body("coverImage").optional({ nullable: true }),
    body("isPublic").optional().isBoolean(),
  ],
  validate,
  tripController.updateTrip,
);

router.delete("/:id", tripController.deleteTrip);

export default router;
