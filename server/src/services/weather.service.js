/**
 * Free weather via Open-Meteo (no API key).
 * https://open-meteo.com/en/docs
 */

const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";
const GEOCODE_BASE = "https://geocoding-api.open-meteo.com/v1/search";

/**
 * Resolve coordinates: use DB when present; otherwise Open-Meteo Geocoding API.
 */
export async function resolveCityCoordinates(city) {
  const lat = city.latitude != null ? Number(city.latitude) : null;
  const lon = city.longitude != null ? Number(city.longitude) : null;
  if (
    lat != null &&
    lon != null &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  ) {
    return { latitude: lat, longitude: lon, source: "database" };
  }

  const name = (city.name || "").trim();
  if (!name) return null;

  const params = new URLSearchParams({
    name,
    count: "15",
    language: "en",
  });
  const url = `${GEOCODE_BASE}?${params.toString()}`;
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) return null;
  const data = await r.json();
  const results = data.results;
  if (!Array.isArray(results) || results.length === 0) return null;

  const want = (city.country || "").toLowerCase().trim();
  let best = results[0];
  if (want) {
    const byCountry = results.find((x) => {
      const c = String(x.country || "").toLowerCase();
      return c === want || c.includes(want) || want.includes(c);
    });
    if (byCountry) best = byCountry;
  }

  return {
    latitude: best.latitude,
    longitude: best.longitude,
    source: "geocoding",
  };
}

/**
 * Current + 7-day daily forecast from Open-Meteo.
 */
export async function fetchOpenMeteoForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "weather_code",
      "wind_speed_10m",
    ].join(","),
    daily: ["weather_code", "temperature_2m_max", "temperature_2m_min"].join(","),
    timezone: "auto",
    forecast_days: "7",
  });

  const url = `${FORECAST_BASE}?${params.toString()}`;
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) {
    const err = new Error(`Open-Meteo HTTP ${r.status}`);
    err.statusCode = 502;
    throw err;
  }

  const json = await r.json();

  // Normalize for clients that expect older field names
  const current = json.current || {};
  const wind =
    current.wind_speed_10m ??
    current.windspeed_10m ??
    null;
  const normalizedCurrent = {
    ...current,
    windspeed_10m: wind,
    wind_speed_10m: wind,
  };

  return {
    available: true,
    ...json,
    current: normalizedCurrent,
  };
}
