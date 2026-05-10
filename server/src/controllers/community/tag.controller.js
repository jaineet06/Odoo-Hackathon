import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";
import * as tagService from "../../services/community/tag.service.js";

export const listTags = asyncHandler(async (req, res) => {
  const tags = await tagService.searchTags(req.query.search || "");
  return sendSuccess(res, tags);
});
