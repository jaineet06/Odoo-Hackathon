/**
 * Client-side fallback: Open-Meteo is free, no API key, CORS-enabled.
 */

const FORECAST = "https://api.open-meteo.com/v1/forecast";
const GEOCODE = "https://geocoding-api.open-meteo.com/v1/search";

function normalizePayload(json) {
  const current = json.current || {};
  const wind = current.wind_speed_10m ?? current.windspeed_10m ?? null;
  return {
    available: true,
    ...json,
    current: {
      ...current,
      windspeed_10m: wind,
      wind_speed_10m: wind,
    },
  };
}

export async function fetchForecastByLatLon(latitude, longitude) {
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
  const r = await fetch(`${FORECAST}?${params}`);
  if (!r.ok) throw new Error("Weather request failed");
  const json = await r.json();
  return normalizePayload(json);
}

export async function geocodeCityClient(name, country) {
  const q = new URLSearchParams({
    name: (name || "").trim(),
    count: "15",
    language: "en",
  });
  const r = await fetch(`${GEOCODE}?${q}`);
  if (!r.ok) return null;
  const data = await r.json();
  const results = data.results;
  if (!Array.isArray(results) || !results.length) return null;
  const want = (country || "").toLowerCase().trim();
  let best = results[0];
  if (want) {
    const hit = results.find((x) => {
      const c = String(x.country || "").toLowerCase();
      return c === want || c.includes(want) || want.includes(c);
    });
    if (hit) best = hit;
  }
  return { latitude: best.latitude, longitude: best.longitude };
}
