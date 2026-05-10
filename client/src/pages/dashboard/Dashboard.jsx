import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calendar, ChevronRight, DollarSign, MapPin, Plane, Plus, Route } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { TripCard } from "@/components/common/TripCard.jsx";
import { SkeletonCard } from "@/components/common/SkeletonCard.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { useAuth } from "@/hooks/useAuth.js";
import {
  cn,
  formatDate,
  formatDateRange,
  formatMoney,
  sumTripSpend,
  uniqueCityCountFromTrips,
  flagEmojiForCountry,
} from "@/lib/utils.js";

// --- Helpers ---
function stopsInOrder(trip) {
  return (trip?.stops || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function tripFocusStatus(trip, now) {
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  if (start <= now && end >= now) return "live";
  if (start > now) return "upcoming";
  return "past";
}

function pickPrimaryTrip(trips, now) {
  const list = trips || [];
  const live = list.filter((t) => {
    const s = new Date(t.startDate);
    const e = new Date(t.endDate);
    return s <= now && e >= now;
  });
  if (live.length) {
    return live.sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
  }
  const upcoming = list.filter((t) => new Date(t.startDate) > now);
  if (upcoming.length) {
    return upcoming.sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
  }
  const past = list.filter((t) => new Date(t.endDate) < now);
  if (!past.length) return null;
  return past.sort((a, b) => new Date(b.endDate) - new Date(a.endDate))[0];
}

function sortTripsForDashboardList(trips, now) {
  return [...(trips || [])].sort((a, b) => {
    const aStat = tripFocusStatus(a, now);
    const bStat = tripFocusStatus(b, now);
    const rank = { live: 0, upcoming: 1, past: 2 };
    if (rank[aStat] !== rank[bStat]) return rank[aStat] - rank[bStat];
    if (aStat === "upcoming") return new Date(a.startDate) - new Date(b.startDate);
    if (aStat === "past") return new Date(b.endDate) - new Date(a.endDate);
    return new Date(b.startDate) - new Date(a.startDate);
  });
}

function countTripActivities(trip) {
  let n = 0;
  for (const s of trip?.stops || []) n += (s.activities || []).length;
  return n;
}

function chronologicalCityTrail(trips) {
  const orderedTrips = [...(trips || [])].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const seen = new Set();
  const nodes = [];
  for (const t of orderedTrips) {
    for (const stop of stopsInOrder(t)) {
      const c = stop.city;
      if (!c?.id) continue;
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      nodes.push({
        id: c.id,
        name: c.name,
        country: c.country,
        imageUrl: c.imageUrl,
        tripName: t.name,
      });
    }
  }
  return nodes;
}

function greetingForHour(h) {
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function daysUntil(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  d.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.ceil((d - now) / 86400000);
}

// --- Components ---

function StatCardPremium({ icon: Icon, value, label, trend, accent }) {
  const styles = {
    brand: {
      value: "text-brand",
      iconWrap: "bg-green-50/80 text-brand ring-1 ring-brand/10",
      badge: "bg-emerald-50 text-brand ring-1 ring-brand/10",
    },
    amber: {
      value: "text-amber-600",
      iconWrap: "bg-amber-50/80 text-amber-600 ring-1 ring-amber-600/10",
      badge: "bg-amber-50/90 text-amber-700 ring-1 ring-amber-600/10",
    },
    coral: {
      value: "text-coral",
      iconWrap: "bg-orange-50/80 text-coral ring-1 ring-coral/10",
      badge: "bg-orange-50/90 text-coral ring-1 ring-coral/10",
    },
  };
  const s = styles[accent];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[20px] border border-stone-200/60 bg-white p-6",
        "shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-200/50"
      )}
    >
      <div
        className={cn(
          "absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
          s.iconWrap
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <p className={cn("font-display text-5xl font-bold tabular-nums leading-none tracking-tight", s.value)}>
        {value}
      </p>
      <p className="mt-3 text-sm font-medium text-stone-500">{label}</p>
      <p className={cn("mt-6 inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider", s.badge)}>
        {trend}
      </p>
    </div>
  );
}

function TripHeroBanner({ trip, status }) {
  const until = daysUntil(trip.startDate);
  const stops = stopsInOrder(trip);
  const cities = stops.map((s) => s.city?.name).filter(Boolean);

  const kicker =
    status === "live"
      ? "Happening now"
      : status === "upcoming"
        ? "Next adventure"
        : "Recent trip";
  const badge =
    status === "live"
      ? "In progress"
      : status === "upcoming"
        ? until > 0
          ? `${until} days to go`
          : until === 0
            ? "Starts today"
            : "Starting soon"
        : `Ended ${formatDate(trip.endDate)}`;

  return (
    <div className="rounded-[24px] border border-stone-200/70 bg-white p-6 shadow-sm ring-1 ring-stone-100 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-stone-500">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
            {kicker}
          </p>
          <h3 className="mt-2 font-display text-3xl font-bold leading-tight text-[#1a1a2e] sm:text-4xl">
            {trip.name}
          </h3>
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-stone-600">
            <Calendar className="h-4 w-4 shrink-0 text-brand" />
            {formatDateRange(trip.startDate, trip.endDate)}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-stone-600">
            <MapPin className="h-4 w-4 shrink-0 text-brand" />
            <span className="line-clamp-1">
              {cities.length ? cities.join(" -> ") : "Add stops to build your route"}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.slice(0, 6).map((c) => (
              <span key={c} className="rounded-full bg-[#f0faf5] px-3 py-1 text-xs font-semibold text-[#245a43] ring-1 ring-[#2d6a4f]/15">
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
          <span className="inline-flex items-center rounded-full bg-stone-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 ring-1 ring-stone-200">
            {badge}
          </span>
          <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-7 font-semibold">
            <Link to={`/trips/${trip.id}`}>View Itinerary</Link>
          </Button>
        </div>
      </div>

      {stops.length > 0 ? (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {stops.slice(0, 6).map((s, idx) => (
            <div key={s.id || `${s.city?.id}-${idx}`} className="min-w-[150px] rounded-xl border border-stone-200 bg-stone-50/70 p-2.5">
              <div className="h-16 w-full overflow-hidden rounded-lg">
                <AppImage
                  type="city"
                  src={s.city?.imageUrl || undefined}
                  alt={s.city?.name || "City"}
                  className="h-full w-full object-cover"
                  wrapperClassName="h-full w-full"
                />
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-semibold text-ink">{s.city?.name || `Stop ${idx + 1}`}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PrimaryTripDetail({ trip, status }) {
  const stops = stopsInOrder(trip);
  const cityLine = stops
    .map((s) => s.city?.name)
    .filter(Boolean)
    .join(" · ");
  const acts = countTripActivities(trip);
  const spent = sumTripSpend(trip);
  const budget =
    trip.totalBudget != null && trip.totalBudget !== ""
      ? Number(trip.totalBudget)
      : null;

  return (
    <div className="flex flex-col gap-4 rounded-[24px] border border-stone-200/60 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between lg:px-8 lg:py-6">
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-display text-xl font-bold text-ink">{trip.name} Details</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-stone-600">
          <span className="flex items-center gap-1.5 font-medium text-brand">
            <Route className="h-4 w-4" strokeWidth={2.5} />
            {stops.length ? `${stops.length} stops` : "No stops yet"}
          </span>
          <span className="text-stone-300">|</span>
          <span className="font-medium">{acts} activities</span>

          {(budget != null && Number.isFinite(budget)) || spent > 0 ? (
            <>
              <span className="text-stone-300">|</span>
              <span className="font-medium">
                {budget != null && Number.isFinite(budget) && `Budget ${formatMoney(budget)} · `}
                Spent ~{formatMoney(spent)}
              </span>
            </>
          ) : null}
        </div>
        {cityLine ? (
          <p className="pt-1 text-sm leading-relaxed text-stone-500">
            <span className="font-semibold text-stone-700">Route: </span>
            {cityLine}
          </p>
        ) : (
          <p className="pt-1 text-sm text-stone-500">Add cities to build your route.</p>
        )}
      </div>
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline" className="rounded-xl border-stone-200/80 font-semibold text-stone-600 hover:bg-stone-50">
          <Link to={`/trips/${trip.id}/view`}>Quick View</Link>
        </Button>
      </div>
    </div>
  );
}

function CityTrailStrip({ cities }) {
  if (!cities.length) return null;
  return (
    <div className="mt-6">
      <div className="flex gap-1 overflow-x-auto pb-4 pt-2 [scrollbar-width:thin]">
        {cities.map((node, i) => {
          const flag = flagEmojiForCountry(node.country) || "🌍";
          return (
            <div key={node.id} className="group flex shrink-0 items-center">
              {i > 0 ? (
                <div className="mx-1 flex h-px w-8 items-center bg-gradient-to-r from-[#2d6a4f]/40 to-[#2d6a4f]/10 sm:w-12" aria-hidden />
              ) : null}
              <Link
                to={`/cities/${node.id}`}
                className="flex w-[120px] flex-col items-center text-center transition-all duration-300 hover:-translate-y-1 hover:opacity-100 sm:w-[140px]"
              >
                <div className="relative mb-3 h-[72px] w-[72px] overflow-hidden rounded-full border border-stone-100 bg-stone-50 shadow-sm ring-4 ring-white transition-shadow duration-300 group-hover:shadow-md">
                  <AppImage
                    type="city"
                    src={node.imageUrl || undefined}
                    alt={node.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    wrapperClassName="h-full w-full"
                  />
                  <span
                    className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-white text-[10px] shadow-sm"
                    aria-hidden
                  >
                    {flag}
                  </span>
                </div>
                <p className="line-clamp-1 px-1 text-xs font-bold text-ink">{node.name}</p>
                <p className="mt-0.5 line-clamp-1 text-[10px] font-medium uppercase tracking-wider text-stone-400">{node.tripName}</p>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PopularDestinationRow({ city }) {
  const flag = flagEmojiForCountry(city.country) || "🌍";
  const filled = Math.min(5, Math.max(1, Math.round(Number(city.costIndex) || 1)));

  return (
    <article
      className={cn(
        "group w-[240px] shrink-0 overflow-hidden rounded-[20px] border border-stone-200/60 bg-white shadow-sm",
        "transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-stone-200/50"
      )}
    >
      <div className="relative h-[160px] w-full overflow-hidden">
        <AppImage
          type="city"
          src={city.imageUrl || undefined}
          alt={city.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          wrapperClassName="h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="space-y-4 p-5">
        <div>
          <h3 className="font-display text-lg font-bold tracking-tight text-ink">
            {city.name}{" "}
            <span className="font-normal" aria-hidden>{flag}</span>
          </h3>
          <p className="text-sm font-medium text-stone-500">{city.country}</p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 w-1.5 rounded-full transition-colors duration-300", i < filled ? "bg-brand" : "bg-stone-200 group-hover:bg-stone-300")}
              />
            ))}
          </div>
        </div>
        <Button
          asChild
          variant="outline"
          className="h-10 w-full rounded-xl border-stone-200 bg-stone-50/50 font-semibold text-brand transition-all hover:border-brand/40 hover:bg-[#f0faf5] hover:text-brand-deep"
        >
          <Link to="/cities">Explore City</Link>
        </Button>
      </div>
    </article>
  );
}

// Custom Tooltip component for Recharts to match the glassy theme
const CustomChartTooltip = ({ active, payload, label, formatter }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-stone-100 bg-white/90 p-3 shadow-lg backdrop-blur-md">
        <p className="mb-1 text-xs font-bold text-stone-500">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm font-semibold text-ink">
            {formatter ? formatter(entry.value) : entry.value}
            <span className="ml-1 text-xs font-normal text-stone-400">{entry.name === 'trips' ? 'trips' : ''}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();

  const fetchTrips = useCallback(() => unwrap(api.get("/trips")), []);
  const { data: trips, loading: tripsLoading } = useFetch(fetchTrips, []);

  const fetchCities = useCallback(
    () =>
      unwrap(
        api.get("/cities", {
          params: { limit: 12, sort: "popularity" },
        }),
      ),
    [],
  );
  const { data: popularCities, loading: citiesLoading } = useFetch(fetchCities, []);

  const stats = useMemo(() => {
    const list = trips || [];
    const now = new Date();
    const totalTrips = list.length;
    const upcoming = list.filter((t) => new Date(t.endDate) >= now).length;
    const citiesVisited = uniqueCityCountFromTrips(list);
    const totalSpent = list.reduce((acc, t) => acc + sumTripSpend(t), 0);
    return { totalTrips, upcoming, citiesVisited, totalSpent };
  }, [trips]);

  const monthTrends = useMemo(() => {
    const list = trips || [];
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const createdThisMonth = list.filter((t) => t.createdAt && new Date(t.createdAt) >= monthStart).length;
    const startingThisMonth = list.filter((t) => {
      const s = new Date(t.startDate);
      return s >= monthStart && s.getMonth() === now.getMonth() && s.getFullYear() === now.getFullYear();
    }).length;
    const soon = list.filter((t) => {
      const u = daysUntil(t.startDate);
      return u > 0 && u <= 45;
    }).length;
    return { createdThisMonth, startingThisMonth, soon };
  }, [trips]);

  const primaryTripBundle = useMemo(() => {
    const now = new Date();
    const p = pickPrimaryTrip(trips, now);
    if (!p) return { trip: null, status: null };
    return { trip: p, status: tripFocusStatus(p, now) };
  }, [trips]);

  const recentTrips = useMemo(() => {
    const now = new Date();
    const list = trips || [];
    const primaryId = primaryTripBundle.trip?.id;
    const rest = primaryId != null ? list.filter((t) => t.id !== primaryId) : list;
    return sortTripsForDashboardList(rest, now).slice(0, 3);
  }, [trips, primaryTripBundle.trip?.id]);

  const tripsByMonth = useMemo(() => {
    const list = trips || [];
    const map = {};
    for (const t of list) {
      if (!t.createdAt) continue;
      const d = new Date(t.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[key] = (map[key] || 0) + 1;
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([key, count]) => ({
        month: key,
        label: new Date(`${key}-01`).toLocaleString(undefined, { month: "short", year: "2-digit" }),
        trips: count,
      }));
  }, [trips]);

  const budgetByTrip = useMemo(() => {
    const list = (trips || []).slice(0, 8);
    return list.map((t) => ({
      name: t.name?.length > 18 ? `${t.name.slice(0, 18)}…` : t.name,
      budget: sumTripSpend(t),
    }));
  }, [trips]);

  const cityTrail = useMemo(() => chronologicalCityTrail(trips).slice(0, 16), [trips]);

  const firstName = user?.name?.split(" ")[0] || "traveler";
  const hour = new Date().getHours();

  return (
    <div className="page-enter space-y-16 p-6 lg:p-10">
      {/* Header */}
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink">
            {greetingForHour(hour)}, {firstName} <span aria-hidden>✈️</span>
          </h1>
          <p className="mt-2 text-lg font-medium text-stone-500">Welcome back to your travel hub</p>
        </div>
        <Button asChild variant="primary" size="lg" className="shrink-0 rounded-xl font-semibold shadow-lg shadow-brand/20 transition-all hover:-translate-y-0.5 hover:shadow-brand/30">
          <Link to="/trips/create" className="gap-2">
            <Plus className="h-5 w-5" strokeWidth={2.5} />
            Plan New Trip
          </Link>
        </Button>
      </header>

      {/* Stats */}
      <section aria-label="Trip statistics">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCardPremium
            icon={Plane}
            accent="brand"
            value={tripsLoading ? "—" : stats.totalTrips}
            label="Total Trips"
            trend={`+${monthTrends.createdThisMonth} this month`}
          />
          <StatCardPremium
            icon={Calendar}
            accent="amber"
            value={tripsLoading ? "—" : stats.upcoming}
            label="Upcoming"
            trend={`+${monthTrends.startingThisMonth} this month`}
          />
          <StatCardPremium
            icon={MapPin}
            accent="coral"
            value={tripsLoading ? "—" : stats.citiesVisited}
            label="Cities Visited"
            trend={`${monthTrends.soon} starting soon`}
          />
          <StatCardPremium
            icon={DollarSign}
            accent="brand"
            value={tripsLoading ? "—" : formatMoney(stats.totalSpent)}
            label="Budget Spent"
            trend="Live estimate"
          />
        </div>
      </section>

      {/* Current, next, or most recent trip */}
      {primaryTripBundle.trip ? (
        <section className="space-y-4 pt-2" aria-label="Your main trip">
          <TripHeroBanner trip={primaryTripBundle.trip} status={primaryTripBundle.status} />
          <PrimaryTripDetail trip={primaryTripBundle.trip} status={primaryTripBundle.status} />
        </section>
      ) : null}

      {/* Recent trips */}
      <section className="pt-2">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            {primaryTripBundle.trip ? "More from your itinerary" : "Your trips"}
          </h2>
          <Link
            to="/trips"
            className="group flex items-center gap-1 text-sm font-bold text-brand transition-colors hover:text-brand-deep"
          >
            View All <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {tripsLoading ? (
          <div className="grid gap-6 md:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (trips?.length ?? 0) === 0 ? (
          <EmptyState
            icon={Plane}
            title="No trips yet"
            description="Create your first itinerary and start exploring the world."
            actionLabel="Plan a trip"
            onAction={() => {
              window.location.href = "/trips/create";
            }}
          />
        ) : recentTrips.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-stone-200/80 bg-stone-50/50 p-12 text-center">
            <p className="text-base font-medium text-stone-500">Your spotlight trip is shown above.</p>
            <Button asChild variant="link" className="mt-2 font-bold text-brand">
              <Link to="/trips">Browse all trips &rarr;</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {recentTrips.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        )}
      </section>

      {/* Charts & Trail */}
      <section className="border-t border-stone-200/60 pt-16" aria-label="Travel stats">
        <h2 className="mb-8 font-display text-2xl font-bold tracking-tight text-ink">Travel Analytics</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[24px] border border-stone-200/60 bg-white p-6 shadow-sm">
            <p className="font-display text-lg font-bold text-ink">Trips over time</p>
            <p className="mb-6 text-sm font-medium text-stone-500">Created by month</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={tripsByMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2d6a4f" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2d6a4f" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#78716c", fontWeight: 500 }} dy={10} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#78716c", fontWeight: 500 }} />
                  <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: '#e7e5e4', strokeWidth: 2, strokeDasharray: '4 4' }} />
                  <Area type="monotone" dataKey="trips" stroke="none" fill="url(#dashArea)" />
                  <Line
                    type="monotone"
                    dataKey="trips"
                    stroke="#2d6a4f"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#fff", stroke: "#2d6a4f", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#2d6a4f", stroke: "#fff", strokeWidth: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-[24px] border border-stone-200/60 bg-white p-6 shadow-sm">
            <p className="font-display text-lg font-bold text-ink">Budget by trip</p>
            <p className="mb-6 text-sm font-medium text-stone-500">Estimated spend on recent trips</p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetByTrip} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tripBar" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#52b788" />
                      <stop offset="100%" stopColor="#2d6a4f" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(v)} tick={{ fontSize: 11, fill: "#78716c", fontWeight: 500 }} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={110} tick={{ fontSize: 11, fill: "#44403c", fontWeight: 600 }} />
                  <Tooltip content={<CustomChartTooltip formatter={(v) => formatMoney(v)} />} cursor={{ fill: '#f5f5f4' }} />
                  <Bar dataKey="budget" fill="url(#tripBar)" radius={[0, 6, 6, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[24px] border border-stone-200/60 bg-white p-6 shadow-sm">
          <p className="font-display text-lg font-bold text-ink">Your Global Footprint</p>
          <p className="text-sm font-medium text-stone-500">Chronological trail of your first-time city visits</p>
          {cityTrail.length > 0 ? (
            <CityTrailStrip cities={cityTrail} />
          ) : (
            <div className="mt-8 flex flex-col items-center justify-center rounded-2xl bg-stone-50/50 p-8 text-center border border-dashed border-stone-200/80">
              <MapPin className="mb-3 h-8 w-8 text-stone-300" />
              <p className="text-sm font-medium text-stone-500">Add stops to your trips to generate your travel trail.</p>
            </div>
          )}
        </div>
      </section>

      {/* Popular destinations */}
      <section className="border-t border-stone-200/60 pt-16">
        <h2 className="mb-8 font-display text-2xl font-bold tracking-tight text-ink">Discover New Places</h2>
        {citiesLoading ? (
          <div className="flex gap-6 overflow-x-auto pb-4">
            <SkeletonCard className="h-72 min-w-[240px] rounded-[20px]" />
            <SkeletonCard className="h-72 min-w-[240px] rounded-[20px]" />
            <SkeletonCard className="h-72 min-w-[240px] rounded-[20px]" />
          </div>
        ) : (
          <div className="-mx-2 flex gap-6 overflow-x-auto px-2 pb-6 pt-2 [scrollbar-width:thin]">
            {(popularCities || []).map((c) => (
              <PopularDestinationRow key={c.id} city={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}