import { useCallback, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Bell,
  Calendar,
  DollarSign,
  Globe,
  LayoutDashboard,
  MapPin,
  Plane,
  Plus,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { TripCard } from "@/components/common/TripCard.jsx";
import { CityCard } from "@/components/common/CityCard.jsx";
import { SkeletonCard } from "@/components/common/SkeletonCard.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { useAuth } from "@/hooks/useAuth.js";
import { cn, formatMoney, sumTripSpend, uniqueCityCountFromTrips } from "@/lib/utils.js";

function CountNumber({ value, format = "int", className }) {
  const ref = useRef(null);
  const wrapRef = useRef(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const target = typeof value === "number" ? value : Number(String(value).replace(/[^\d.-]/g, "")) || 0;
      const obj = { n: 0 };
      gsap.to(obj, {
        n: target,
        duration: 1.15,
        ease: "power2.out",
        onUpdate: () => {
          if (!el) return;
          if (format === "money") {
            el.textContent = formatMoney(obj.n);
          } else {
            el.textContent = String(Math.round(obj.n));
          }
        },
      });
    },
    { scope: wrapRef, dependencies: [value, format] },
  );

  return (
    <span ref={wrapRef} className={cn("inline-block tabular-nums", className)}>
      <span ref={ref}>{format === "money" ? formatMoney(0) : "0"}</span>
    </span>
  );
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

export default function Dashboard() {
  const { user } = useAuth();

  const fetchTrips = useCallback(() => unwrap(api.get("/trips")), []);
  const { data: trips, loading: tripsLoading } = useFetch(fetchTrips, []);

  const fetchCities = useCallback(
    () =>
      unwrap(
        api.get("/cities", {
          params: { limit: 8, sort: "popularity" },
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

  const trendThisMonth = useMemo(() => {
    const list = trips || [];
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return list.filter((t) => t.createdAt && new Date(t.createdAt) >= start).length;
  }, [trips]);

  const upcomingTrip = useMemo(() => {
    const list = trips || [];
    const now = new Date();
    const futureOrActive = list.filter((t) => new Date(t.endDate) >= now);
    return futureOrActive.sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0] ?? null;
  }, [trips]);

  const recentTrips = useMemo(() => (trips || []).slice(0, 3), [trips]);

  const firstName = user?.name?.split(" ")[0] || "traveler";
  const hour = new Date().getHours();

  return (
    <div className="space-y-10 animate-fade-up">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <PageHeader
            title={`${greetingForHour(hour)}, ${firstName} ✈️`}
            description="Here's what's happening with your trips"
          />
        </div>
        <div className="flex shrink-0 items-center gap-3 lg:pt-2">
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-muted-soft shadow-sm transition hover:border-brand/30 hover:text-brand"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral" />
          </button>
          <Link
            to="/profile"
            className="flex h-11 w-11 overflow-hidden rounded-full border border-stone-200 shadow-sm ring-2 ring-white"
          >
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=52b788&color=fff`
              }
              alt=""
              className="h-full w-full object-cover"
            />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Plane}
          label="Total Trips"
          accent="brand"
          loading={tripsLoading}
          valueNode={<CountNumber value={stats.totalTrips} />}
          trend={`+${trendThisMonth} this month`}
        />
        <StatCard
          icon={Calendar}
          label="Upcoming Trips"
          accent="amber"
          loading={tripsLoading}
          valueNode={<CountNumber value={stats.upcoming} />}
          trend={`+${trendThisMonth} this month`}
        />
        <StatCard
          icon={MapPin}
          label="Cities Visited"
          accent="coral"
          loading={tripsLoading}
          valueNode={<CountNumber value={stats.citiesVisited} />}
          trend={`+${trendThisMonth} this month`}
        />
        <StatCard
          icon={DollarSign}
          label="Total Budget Spent"
          accent="brand"
          loading={tripsLoading}
          valueNode={<CountNumber value={stats.totalSpent} format="money" />}
          trend={`+${trendThisMonth} this month`}
        />
      </div>

      {upcomingTrip ? (
        <section>
          <UpcomingBanner trip={upcomingTrip} />
        </section>
      ) : null}

      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-ink">Your Recent Adventures</h2>
          <Link to="/trips" className="text-sm font-medium text-brand hover:underline">
            View All Trips →
          </Link>
        </div>
        {tripsLoading ? (
          <div className="grid gap-6 md:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : recentTrips.length === 0 ? (
          <EmptyState
            icon={Plane}
            title="No trips yet"
            description="Create your first itinerary and start exploring."
            actionLabel="Plan a trip"
            onAction={() => {
              window.location.href = "/trips/create";
            }}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {recentTrips.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-ink">Discover New Places</h2>
          <Link to="/cities" className="text-sm font-medium text-brand hover:underline">
            Browse Cities
          </Link>
        </div>
        {citiesLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            <SkeletonCard className="min-w-[260px]" />
            <SkeletonCard className="min-w-[260px]" />
            <SkeletonCard className="min-w-[260px]" />
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {(popularCities || []).map((c) => (
              <div key={c.id} className="min-w-[260px] max-w-xs shrink-0">
                <CityCard city={c} onAdd={() => (window.location.href = "/cities")} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <Button asChild size="lg" className="h-14 gap-2 rounded-xl px-8 text-base">
          <Link to="/trips/create">
            <Plus className="h-5 w-5" /> Plan New Trip
          </Link>
        </Button>
        <Button asChild variant="secondary" size="lg" className="h-14 rounded-xl px-8 text-base">
          <Link to="/cities">
            <Globe className="h-5 w-5" /> Browse Cities
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="h-14 rounded-xl px-8 text-base">
          <Link to="/activities">
            <Zap className="h-5 w-5" /> Explore Activities
          </Link>
        </Button>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, valueNode, loading, trend, accent }) {
  const ring =
    accent === "amber"
      ? "bg-amber-warm/15 text-amber-900"
      : accent === "coral"
        ? "bg-coral/15 text-coral-deep"
        : "bg-brand/10 text-brand";
  return (
    <Card className="border-stone-200 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-light/60 hover:shadow-card-hover">
      <CardContent className="flex items-start gap-4 p-5">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", ring)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-soft">{label}</p>
          <div className="mt-1 text-3xl font-semibold text-ink">
            {loading ? "—" : valueNode}
          </div>
          <p className="mt-2 inline-flex rounded-full bg-brand/5 px-2 py-0.5 text-xs font-medium text-brand">
            {trend}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function UpcomingBanner({ trip }) {
  const img =
    trip.coverImage ||
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=80";
  const until = daysUntil(trip.startDate);
  const cities = (trip.stops || []).map((s) => s.city?.name).filter(Boolean);

  return (
    <Card className="overflow-hidden border-0 shadow-card">
      <div className="relative min-h-[220px] w-full">
        <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1b4332]/95 via-[#1b4332]/70 to-transparent" />
        <div className="relative flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="glass-panel max-w-xl rounded-2xl p-5 text-white shadow-glass">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Next up</p>
            <h3 className="font-display mt-1 text-2xl font-semibold md:text-3xl">{trip.name}</h3>
            <p className="mt-2 text-sm text-white/90">
              {until > 0 ? (
                <>
                  <span className="font-semibold text-brand-light">{until} days</span> until departure
                </>
              ) : (
                "Trip window open — safe travels!"
              )}
            </p>
            {cities.length ? (
              <p className="mt-2 text-sm text-white/80">
                <MapPin className="mr-1 inline h-4 w-4 text-brand-light" />
                {cities.slice(0, 4).join(" · ")}
                {cities.length > 4 ? ` +${cities.length - 4}` : ""}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              className="rounded-xl bg-white text-brand-deep hover:bg-white/90"
            >
              <Link to={`/trips/${trip.id}`}>Trip hub</Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-xl border border-white/40 bg-white/10 text-white hover:bg-white/20">
              <Link to={`/trips/${trip.id}/itinerary`}>
                <LayoutDashboard className="mr-2 h-4 w-4" /> Builder
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
