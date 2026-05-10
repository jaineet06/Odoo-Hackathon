import { Router } from "express";
import * as budgetController from "../controllers/budget.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get("/", budgetController.getBudget);

export default router;
