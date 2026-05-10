import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";
import * as commentService from "../../services/community/comment.service.js";

export const listComments = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id ?? null;
  const tree = await commentService.listCommentsTree(Number(req.params.postId), viewerId);
  return sendSuccess(res, tree);
});

export const createComment = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(req.user.id, Number(req.params.postId), req.body);
  return sendSuccess(res, comment, 201);
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(
    req.user.id,
    req.user.role,
    Number(req.params.id),
    req.body.content,
  );
  return sendSuccess(res, comment);
});

export const removeComment = asyncHandler(async (req, res) => {
  const result = await commentService.deleteComment(req.user.id, req.user.role, Number(req.params.id));
  return sendSuccess(res, result);
});

export const toggleLike = asyncHandler(async (req, res) => {
  const result = await commentService.toggleCommentLike(req.user.id, Number(req.params.id));
  return sendSuccess(res, result);
});
