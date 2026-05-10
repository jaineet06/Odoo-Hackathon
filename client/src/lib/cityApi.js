import api from "@/lib/api.js";

function data(res) {
  return res.data?.data ?? res.data;
}

export async function getCityDetail(cityId) {
  const res = await api.get(`/cities/${cityId}`);
  return data(res);
}

export async function getCityWeather(cityId) {
  const res = await api.get(`/cities/${cityId}/weather`);
  return data(res);
}
