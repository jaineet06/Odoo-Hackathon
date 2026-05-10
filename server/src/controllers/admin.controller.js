import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as adminService from "../services/admin.service.js";

export const getStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getAdminStats();
  return sendSuccess(res, stats);
});

export const listUsers = asyncHandler(async (req, res) => {
  const users = await adminService.listAdminUsers();
  return sendSuccess(res, users);
});

export const suspendUser = asyncHandler(async (req, res) => {
  await adminService.suspendUser(Number(req.params.id), req.body.suspended);
  return sendSuccess(res, { updated: true });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.user.id === Number(req.params.id)) {
    const err = new Error("Cannot delete your own account from admin panel");
    err.statusCode = 400;
    throw err;
  }
  await adminService.deleteUserAdmin(Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});
