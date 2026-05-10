import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as tripService from "../services/trip.service.js";

export const listTrips = asyncHandler(async (req, res) => {
  const trips = await tripService.listTrips(req.user.id);
  return sendSuccess(res, trips);
});

export const createTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.createTrip(req.user.id, req.body);
  return sendSuccess(res, trip, 201);
});

export const getTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripForOwner(
    req.user.id,
    Number(req.params.id),
    req.user.role,
  );
  return sendSuccess(res, trip);
});

export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.updateTrip(req.user.id, Number(req.params.id), req.body);
  return sendSuccess(res, trip);
});

export const deleteTrip = asyncHandler(async (req, res) => {
  await tripService.deleteTrip(req.user.id, Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});

export const getPublicTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getPublicTrip(Number(req.params.id));
  return sendSuccess(res, trip);
});

export const cloneTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.cloneTripToUser(Number(req.params.id), req.user.id);
  return sendSuccess(res, trip, 201);
});
