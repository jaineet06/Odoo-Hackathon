import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as budgetService from "../services/budget.service.js";

export const getBudget = asyncHandler(async (req, res) => {
  const budget = await budgetService.getBudgetForTrip(Number(req.params.tripId), req.user.id);
  return sendSuccess(res, budget);
});
