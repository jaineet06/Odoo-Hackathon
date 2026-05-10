import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as userService from "../services/user.service.js";

export const getMe = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.user.id);
  return sendSuccess(res, profile);
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  return sendSuccess(res, user);
});

export const deleteMe = asyncHandler(async (req, res) => {
  await userService.deleteAccount(req.user.id);
  return sendSuccess(res, { deleted: true });
});

export const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user.id, req.body);
  return sendSuccess(res, { updated: true }, 200, "Password updated");
});
