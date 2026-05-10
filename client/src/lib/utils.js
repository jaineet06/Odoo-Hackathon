import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(d) {
  if (!d) return "";
  const dt = typeof d === "string" || d instanceof Date ? new Date(d) : d;
  return dt.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateRange(start, end) {
  if (!start || !end) return "";
  return `${formatDate(start)} — ${formatDate(end)}`;
}

/** Used for all money display (UI, charts, exports). */
export const APP_CURRENCY = "INR";

export function formatMoney(n, currency = APP_CURRENCY) {
  const v = Number(n) || 0;
  const locale = currency === "INR" ? "en-IN" : undefined;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(v);
}

export function flagEmojiForCountry(country) {
  const map = {
    India: "🇮🇳",
    France: "🇫🇷",
    Japan: "🇯🇵",
    Thailand: "🇹🇭",
    UAE: "🇦🇪",
    Indonesia: "🇮🇩",
    Singapore: "🇸🇬",
    Portugal: "🇵🇹",
    Greece: "🇬🇷",
    Morocco: "🇲🇦",
    Italy: "🇮🇹",
    Spain: "🇪🇸",
    "United States": "🇺🇸",
    "United Kingdom": "🇬🇧",
  };
  return map[country] || "🌍";
}

export function daysBetween(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor((e - s) / 86400000) + 1);
}

export function sumTripSpend(trip) {
  if (!trip?.stops) return 0;
  let sum = 0;
  for (const stop of trip.stops) {
    for (const sa of stop.activities || []) {
      sum += Number(sa.activity?.cost) || 0;
    }
  }
  return sum;
}

export function uniqueCityCountFromTrips(trips) {
  const ids = new Set();
  for (const t of trips || []) {
    for (const s of t.stops || []) {
      if (s.city?.id != null) ids.add(s.city.id);
    }
  }
  return ids.size;
}
