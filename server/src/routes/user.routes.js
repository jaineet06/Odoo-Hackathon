import { Router } from "express";
import { body } from "express-validator";
import * as userController from "../controllers/user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/me", userController.getMe);

router.put(
  "/me",
  [
    body("name").optional().trim().notEmpty(),
    body("avatar").optional({ nullable: true }),
    body("phone").optional({ nullable: true }).isString(),
    body("country").optional({ nullable: true }).isString(),
    body("city").optional({ nullable: true }).isString(),
  ],
  validate,
  userController.updateMe,
);

router.put(
  "/me/password",
  [
    body("currentPassword").notEmpty(),
    body("newPassword").isLength({ min: 8 }),
  ],
  validate,
  userController.changePassword,
);

router.delete("/me", userController.deleteMe);

export default router;
