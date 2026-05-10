import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as packingService from "../services/packing.service.js";

export const listPacking = asyncHandler(async (req, res) => {
  const items = await packingService.listPacking(req.user.id, Number(req.params.tripId));
  return sendSuccess(res, items);
});

export const addPacking = asyncHandler(async (req, res) => {
  const item = await packingService.addPackingItem(req.user.id, Number(req.params.tripId), req.body);
  return sendSuccess(res, item, 201);
});

export const updatePacking = asyncHandler(async (req, res) => {
  const item = await packingService.updatePackingItem(
    req.user.id,
    Number(req.params.tripId),
    Number(req.params.id),
    req.body,
  );
  return sendSuccess(res, item);
});

export const deletePacking = asyncHandler(async (req, res) => {
  await packingService.deletePackingItem(
    req.user.id,
    Number(req.params.tripId),
    Number(req.params.id),
  );
  return sendSuccess(res, { deleted: true });
});

export const resetPacking = asyncHandler(async (req, res) => {
  await packingService.resetAllPacking(req.user.id, Number(req.params.tripId));
  return sendSuccess(res, { reset: true });
});

export const bulkPacked = asyncHandler(async (req, res) => {
  await packingService.bulkUpdatePacking(
    req.user.id,
    Number(req.params.tripId),
    req.body.ids,
    req.body.isPacked,
  );
  return sendSuccess(res, { updated: true });
});

export const bulkDeletePacking = asyncHandler(async (req, res) => {
  await packingService.bulkDeletePacking(req.user.id, Number(req.params.tripId), req.body.ids);
  return sendSuccess(res, { deleted: true });
});
