import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as noteService from "../services/note.service.js";

export const listNotes = asyncHandler(async (req, res) => {
  const notes = await noteService.listNotes(req.user.id, Number(req.params.tripId), req.query.stopId);
  return sendSuccess(res, notes);
});

export const createNote = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user.id, Number(req.params.tripId), req.body);
  return sendSuccess(res, note, 201);
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(
    req.user.id,
    Number(req.params.tripId),
    Number(req.params.id),
    req.body,
  );
  return sendSuccess(res, note);
});

export const deleteNote = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.user.id, Number(req.params.tripId), Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});
