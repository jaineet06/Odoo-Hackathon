import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";
import * as postService from "../../services/community/post.service.js";

export const listPosts = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const result = await postService.listPosts(req.query, viewerId);
  return sendSuccess(res, result);
});

export const createPost = asyncHandler(async (req, res) => {
  const post = await postService.createPost(req.user.id, req.body);
  return sendSuccess(res, post, 201);
});

export const getPost = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const post = await postService.getPostById(Number(req.params.id), viewerId);
  return sendSuccess(res, post);
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await postService.updatePost(req.user.id, req.user.role, Number(req.params.id), req.body);
  return sendSuccess(res, post);
});

export const removePost = asyncHandler(async (req, res) => {
  const result = await postService.deletePost(req.user.id, req.user.role, Number(req.params.id));
  return sendSuccess(res, result);
});

export const toggleLike = asyncHandler(async (req, res) => {
  const result = await postService.togglePostLike(req.user.id, Number(req.params.id));
  return sendSuccess(res, result);
});

export const getTrending = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const data = await postService.getTrending(viewerId);
  return sendSuccess(res, data);
});
