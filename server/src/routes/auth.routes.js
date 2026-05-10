import { Router } from "express";
import { body } from "express-validator";
import * as authController from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
    body("avatar").optional({ nullable: true }).isString(),
    body("phone").optional({ nullable: true }).isString(),
    body("country").optional({ nullable: true }).isString(),
    body("city").optional({ nullable: true }).isString(),
  ],
  validate,
  authController.register,
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  validate,
  authController.login,
);

export default router;
