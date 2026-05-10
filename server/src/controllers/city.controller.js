import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as cityService from "../services/city.service.js";

export const searchCities = asyncHandler(async (req, res) => {
  const cities = await cityService.searchCities(req.query);
  return sendSuccess(res, cities);
});

export const createCity = asyncHandler(async (req, res) => {
  const city = await cityService.createCity(req.body);
  return sendSuccess(res, city, 201);
});

export const listAllCitiesAdmin = asyncHandler(async (req, res) => {
  const cities = await cityService.listAllCities();
  return sendSuccess(res, cities);
});

export const updateCityAdmin = asyncHandler(async (req, res) => {
  const city = await cityService.updateCity(Number(req.params.id), req.body);
  return sendSuccess(res, city);
});

export const deleteCityAdmin = asyncHandler(async (req, res) => {
  await cityService.deleteCity(Number(req.params.id));
  return sendSuccess(res, { deleted: true });
});
