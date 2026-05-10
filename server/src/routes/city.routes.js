import { Router } from "express";
import { body, query } from "express-validator";
import * as cityController from "../controllers/city.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/rbac.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.get(
  "/",
  [
    query("search").optional().isString(),
    query("country").optional().isString(),
    query("region").optional().isString(),
    query("limit").optional().isInt(),
    query("sort").optional().isString(),
  ],
  validate,
  cityController.searchCities,
);

router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("name").trim().notEmpty(),
    body("country").trim().notEmpty(),
    body("region").optional({ nullable: true }),
    body("costIndex").optional().isFloat(),
    body("popularity").optional().isInt(),
    body("imageUrl").optional({ nullable: true }),
  ],
  validate,
  cityController.createCity,
);

export default router;
