import { Router } from "express";
import { body } from "express-validator";
import * as packingController from "../controllers/packing.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get("/", packingController.listPacking);

router.post(
  "/",
  [
    body("name").trim().notEmpty(),
    body("category").optional().isString(),
    body("subCategory").optional({ nullable: true }).isString(),
    body("isPacked").optional().isBoolean(),
  ],
  validate,
  packingController.addPacking,
);

router.post("/reset", packingController.resetPacking);

router.post(
  "/bulk/packed",
  [body("ids").isArray({ min: 1 }), body("ids.*").isInt(), body("isPacked").isBoolean()],
  validate,
  packingController.bulkPacked,
);

router.post(
  "/bulk/delete",
  [body("ids").isArray({ min: 1 }), body("ids.*").isInt()],
  validate,
  packingController.bulkDeletePacking,
);

router.put(
  "/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("category").optional().isString(),
    body("subCategory").optional({ nullable: true }).isString(),
    body("isPacked").optional().isBoolean(),
  ],
  validate,
  packingController.updatePacking,
);

router.delete("/:id", packingController.deletePacking);

export default router;
