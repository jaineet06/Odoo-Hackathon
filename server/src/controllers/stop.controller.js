import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as stopService from "../services/stop.service.js";

export const listStops = asyncHandler(async (req, res) => {
  const stops = await stopService.listStops(req.user.id, Number(req.params.tripId));
  return sendSuccess(res, stops);
});

export const createStop = asyncHandler(async (req, res) => {
  const stop = await stopService.createStop(req.user.id, Number(req.params.tripId), req.body);
  return sendSuccess(res, stop, 201);
});

export const updateStop = asyncHandler(async (req, res) => {
  const stop = await stopService.updateStop(
    req.user.id,
    Number(req.params.tripId),
    Number(req.params.id),
    req.body,
  );
  return sendSuccess(res, stop);
});

export const deleteStop = asyncHandler(async (req, res) => {
  await stopService.deleteStop(req.user.id, Number(req.params.tripId), Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});

export const reorderStops = asyncHandler(async (req, res) => {
  const stops = await stopService.reorderStops(
    req.user.id,
    Number(req.params.tripId),
    req.body.orderedIds,
  );
  return sendSuccess(res, stops);
});
