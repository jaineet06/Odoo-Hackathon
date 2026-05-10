export function weatherEmojiFromCode(code) {
  const c = Number(code);
  if (c === 0) return "☀️";
  if ([1, 2, 3].includes(c)) return "⛅";
  if ([45, 48].includes(c)) return "🌫️";
  if ([51, 53, 55].includes(c)) return "🌦️";
  if ([61, 63, 65].includes(c)) return "🌧️";
  if ([80, 81, 82].includes(c)) return "🌦️";
  if (c === 95) return "⛈️";
  return "🌤️";
}

export function weatherLabelFromCode(code) {
  const c = Number(code);
  if (c === 0) return "Clear Sky";
  if ([1, 2, 3].includes(c)) return "Partly Cloudy";
  if ([45, 48].includes(c)) return "Foggy";
  if ([51, 53, 55].includes(c)) return "Drizzle";
  if ([61, 63, 65].includes(c)) return "Rainy";
  if ([80, 81, 82].includes(c)) return "Showers";
  if (c === 95) return "Thunderstorm";
  return "Forecast";
}
