import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as activityService from "../services/activity.service.js";

export const searchActivities = asyncHandler(async (req, res) => {
  const activities = await activityService.searchActivities(req.query);
  return sendSuccess(res, activities);
});

export const createActivity = asyncHandler(async (req, res) => {
  const activity = await activityService.createActivity(req.body);
  return sendSuccess(res, activity, 201);
});

export const listStopActivities = asyncHandler(async (req, res) => {
  const items = await activityService.listStopActivities(req.user.id, Number(req.params.stopId));
  return sendSuccess(res, items);
});

export const addStopActivity = asyncHandler(async (req, res) => {
  const item = await activityService.addStopActivity(req.user.id, Number(req.params.stopId), req.body);
  return sendSuccess(res, item, 201);
});

export const removeStopActivity = asyncHandler(async (req, res) => {
  await activityService.removeStopActivity(
    req.user.id,
    Number(req.params.stopId),
    Number(req.params.id),
  );
  return sendSuccess(res, { deleted: true });
});

export const listAllActivitiesAdmin = asyncHandler(async (req, res) => {
  const items = await activityService.listAllActivities();
  return sendSuccess(res, items);
});

export const updateActivityAdmin = asyncHandler(async (req, res) => {
  const activity = await activityService.updateActivity(Number(req.params.id), req.body);
  return sendSuccess(res, activity);
});

export const deleteActivityAdmin = asyncHandler(async (req, res) => {
  await activityService.deleteActivity(Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});
