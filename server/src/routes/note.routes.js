import { Router } from "express";
import { body } from "express-validator";
import * as noteController from "../controllers/note.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get("/", noteController.listNotes);

router.post(
  "/",
  [
    body("content").trim().notEmpty(),
    body("stopId").optional({ nullable: true }).isInt(),
  ],
  validate,
  noteController.createNote,
);

router.put(
  "/:id",
  [
    body("content").optional().trim().notEmpty(),
    body("stopId").optional({ nullable: true }).isInt(),
  ],
  validate,
  noteController.updateNote,
);

router.delete("/:id", noteController.deleteNote);

export default router;
