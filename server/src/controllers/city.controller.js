import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import * as cityService from "../services/city.service.js";
import { resolveCityCoordinates, fetchOpenMeteoForecast } from "../services/weather.service.js";
import { prisma } from "../config/db.js";

export const searchCities = asyncHandler(async (req, res) => {
  const cities = await cityService.searchCities(req.query);
  return sendSuccess(res, cities);
});

export const getCityById = asyncHandler(async (req, res) => {
  const city = await cityService.getCityDetail(Number(req.params.cityId));
  return sendSuccess(res, city);
});

export const getCityWeather = asyncHandler(async (req, res) => {
  const cityId = Number(req.params.cityId);
  const city = await prisma.city.findUnique({
    where: { id: cityId },
    select: { id: true, name: true, country: true, latitude: true, longitude: true },
  });
  if (!city) {
    const err = new Error("City not found");
    err.statusCode = 404;
    throw err;
  }

  const coords = await resolveCityCoordinates(city);
  if (!coords) {
    return sendSuccess(res, { available: false, reason: "no_coordinates" });
  }

  try {
    const payload = await fetchOpenMeteoForecast(coords.latitude, coords.longitude);
    return sendSuccess(res, {
      ...payload,
      _meta: { coordsSource: coords.source },
    });
  } catch (e) {
    const err = new Error(e.message || "Weather service unavailable");
    err.statusCode = e.statusCode || 502;
    throw err;
  }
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
