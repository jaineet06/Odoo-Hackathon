import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";
import * as followService from "../../services/community/follow.service.js";

export const toggleFollow = asyncHandler(async (req, res) => {
  const result = await followService.toggleFollow(req.user.id, Number(req.params.userId));
  return sendSuccess(res, result);
});

export const getProfile = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const profile = await followService.getUserPublicProfile(Number(req.params.userId), viewerId);
  return sendSuccess(res, profile);
});

export const listFollowers = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await followService.listFollowersPage(Number(req.params.userId), viewerId, page, limit);
  return sendSuccess(res, data);
});

export const listFollowing = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await followService.listFollowingPage(Number(req.params.userId), viewerId, page, limit);
  return sendSuccess(res, data);
});
