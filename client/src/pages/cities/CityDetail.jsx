import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CloudSun,
  DollarSign,
  Plane,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ActivityCard } from "@/components/common/ActivityCard.jsx";
import { PostCard } from "@/components/community/PostCard.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import { getCityDetail, getCityWeather } from "@/lib/cityApi.js";
import { fetchForecastByLatLon, geocodeCityClient } from "@/lib/weatherApi.js";
import { weatherEmojiFromCode, weatherLabelFromCode } from "@/lib/weatherFormat.js";
import { getPosts } from "@/lib/communityApi.js";
import api, { unwrap } from "@/lib/api.js";
import { cn, flagEmojiForCountry, formatDateRange } from "@/lib/utils.js";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import { AppImage } from "@/components/common/AppImage.jsx";

function costBucket(costIndex) {
  const x = Number(costIndex) || 1;
  if (x < 1.3) return "Budget";
  if (x <= 2) return "Mid-range";
  return "Luxury";
}

function CostDots({ costIndex }) {
  const filled = Math.min(5, Math.max(0, Math.round(Number(costIndex) || 0)));
  return (
    <div className="flex gap-1.5" aria-label={`Cost index ${filled} of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn("h-2.5 w-2.5 rounded-full", i < filled ? "bg-white" : "bg-white/30")}
        />
      ))}
    </div>
  );
}

export default function CityDetail() {
  const { cityId } = useParams();
  const navigate = useNavigate();
  const id = Number(cityId);
  const [city, setCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [activityFilter, setActivityFilter] = useState("ALL");
  const [trips, setTrips] = useState([]);
  const [tripId, setTripId] = useState("");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [stopBusy, setStopBusy] = useState(false);
  const [activityPick, setActivityPick] = useState(null);
  const [activityTripId, setActivityTripId] = useState("");
  const [stopPickId, setStopPickId] = useState("");
  const [addActBusy, setAddActBusy] = useState(false);

  const loadCity = useCallback(async () => {
    try {
      const c = await getCityDetail(id);
      setCity(c);
    } catch {
      toast.error("City not found");
      navigate("/cities", { replace: true });
    }
  }, [id, navigate]);

  useEffect(() => {
    loadCity();
  }, [loadCity]);

  useEffect(() => {
    setWeather(null);
    setWeatherLoading(true);
  }, [id]);

  useEffect(() => {
    if (!city || city.id !== id) return;
    let alive = true;

    async function loadWeather() {
      setWeatherLoading(true);
      try {
        let w = await getCityWeather(id);
        if (!alive) return;
        if (w?.available) {
          setWeather(w);
          return;
        }

        if (city.latitude != null && city.longitude != null) {
          try {
            w = await fetchForecastByLatLon(city.latitude, city.longitude);
            if (alive && w?.available) {
              setWeather(w);
              return;
            }
          } catch {
            /* try geocode */
          }
        }

        const geo = await geocodeCityClient(city.name, city.country);
        if (!alive || !geo) {
          setWeather({ available: false, reason: "no_location" });
          return;
        }
        w = await fetchForecastByLatLon(geo.latitude, geo.longitude);
        if (alive) setWeather(w?.available ? w : { available: false });
      } catch {
        try {
          const geo =
            city.latitude != null && city.longitude != null
              ? { latitude: city.latitude, longitude: city.longitude }
              : await geocodeCityClient(city.name, city.country);
          if (!alive || !geo) {
            setWeather(null);
            return;
          }
          const w = await fetchForecastByLatLon(geo.latitude, geo.longitude);
          if (alive) setWeather(w);
        } catch {
          if (alive) setWeather(null);
        }
      } finally {
        if (alive) setWeatherLoading(false);
      }
    }

    loadWeather();
    return () => {
      alive = false;
    };
  }, [id, city]);

  useEffect(() => {
    if (!city?.name) return;
    let alive = true;
    (async () => {
      try {
        const feed = await getPosts({ tag: city.name, limit: 3, page: 1 });
        if (alive) setPosts(feed.posts || []);
      } catch {
        if (alive) setPosts([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, [city?.name]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await unwrap(api.get("/trips"));
        if (alive) setTrips(list || []);
      } catch {
        if (alive) setTrips([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const selectedTrip = useMemo(() => trips.find((t) => String(t.id) === tripId), [trips, tripId]);
  const activityTrip = useMemo(
    () => trips.find((t) => String(t.id) === activityTripId),
    [trips, activityTripId],
  );

  const stopsForCity = useMemo(() => {
    if (!activityTrip?.stops) return [];
    return activityTrip.stops.filter((s) => s.cityId === id || s.city?.id === id);
  }, [activityTrip, id]);

  const filteredActivities = useMemo(() => {
    const list = city?.activities || [];
    if (activityFilter === "ALL") return list;
    return list.filter((a) => a.type === activityFilter);
  }, [city, activityFilter]);

  const activityTypes = useMemo(() => {
    const s = new Set((city?.activities || []).map((a) => a.type).filter(Boolean));
    return ["ALL", ...Array.from(s)];
  }, [city]);

  const flag = city ? flagEmojiForCountry(city.country) || "🌍" : "🌍";

  async function addStop() {
    if (!tripId || !arrival || !departure) {
      toast.error("Select trip and dates");
      return;
    }
    setStopBusy(true);
    try {
      await unwrap(
        api.post(`/trips/${tripId}/stops`, {
          cityId: id,
          arrivalDate: new Date(arrival).toISOString(),
          departureDate: new Date(departure).toISOString(),
        }),
      );
      toast.success(
        (t) => (
          <span>
            Stop added.{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => {
                toast.dismiss(t.id);
                navigate(`/trips/${tripId}`);
              }}
            >
              View Trip →
            </button>
          </span>
        ),
        { duration: 5000 },
      );
      setArrival("");
      setDeparture("");
    } catch {
      toast.error("Could not add stop");
    } finally {
      setStopBusy(false);
    }
  }

  async function addActivityToStop() {
    if (!activityPick || !stopPickId) {
      toast.error("Choose a stop on this trip");
      return;
    }
    setAddActBusy(true);
    try {
      await unwrap(
        api.post(`/stops/${stopPickId}/activities`, {
          activityId: activityPick.id,
        }),
      );
      toast.success("Activity added to itinerary");
      setActivityPick(null);
      setStopPickId("");
    } catch {
      toast.error("Could not add activity");
    } finally {
      setAddActBusy(false);
    }
  }

  if (!city) {
    return (
      <div className="space-y-4 px-4 py-8">
        <Skeleton className="h-[360px] w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  const current = weather?.current;
  const daily = weather?.daily;
  const wCode = current?.weather_code ?? current?.weathercode;
  const temp = current?.temperature_2m;
  const windKmh = current?.wind_speed_10m ?? current?.windspeed_10m;
  const feelsLike = current?.apparent_temperature;
  const tripsPublic = (city.tripsVisited || []).slice(0, 4);

  return (
    <div className="page-enter pb-16">
      <div className="relative h-[360px] w-full overflow-hidden">
        <AppImage
          type="city"
          src={city.imageUrl || undefined}
          alt={city.name}
          className="h-full w-full object-cover"
          wrapperClassName="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute left-4 top-4 md:left-8">
          <Button
            asChild
            variant="outline"
            className="rounded-xl border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
          >
            <Link to="/cities">
              <ArrowLeft className="mr-2 h-4 w-4" /> Cities
            </Link>
          </Button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <h1 className="font-display text-4xl font-bold text-white md:text-5xl">{city.name}</h1>
          <p className="mt-2 text-lg text-white/80">
            {city.country}
            {city.region ? ` · ${city.region}` : ""}
          </p>
          <div className="mt-4">
            <CostDots costIndex={city.costIndex} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <DollarSign className="h-8 w-8 text-[#2d6a4f]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Cost index</p>
            <p className="mt-1 text-xl font-bold text-stone-900">{costBucket(city.costIndex)}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <TrendingUp className="h-8 w-8 text-amber-500" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Popularity</p>
            <p className="mt-1 text-xl font-bold text-stone-900">{city.popularity}%</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Zap className="h-8 w-8 text-[#e76f51]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Activities</p>
            <p className="mt-1 text-xl font-bold text-stone-900">{city.activities?.length ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <Plane className="h-8 w-8 text-indigo-600" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Trips visited</p>
            <p className="mt-1 text-xl font-bold text-stone-900">{city.tripsVisited?.length ?? 0}</p>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,35%)]">
          <div className="min-w-0 space-y-8">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <CloudSun className="h-6 w-6 text-[#2d6a4f]" />
                <h2 className="font-display text-xl font-semibold text-stone-900">Current Weather</h2>
              </div>
              {weatherLoading ? (
                <div className="mt-6 space-y-3">
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </div>
              ) : !weather?.available ? (
                <p className="mt-4 text-sm text-stone-500">
                  Weather could not be loaded. Check your connection or try again later.
                </p>
              ) : (
                <>
                  <div className="mt-6 flex flex-wrap items-end gap-4">
                    <span className="text-6xl leading-none">{weatherEmojiFromCode(wCode)}</span>
                    <div>
                      <p className="text-5xl font-bold text-stone-900">
                        {temp != null ? `${Math.round(temp)}°C` : "—"}
                      </p>
                      <p className="text-stone-500">{weatherLabelFromCode(wCode)}</p>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
                    <div className="rounded-xl bg-stone-50 p-3 text-center">
                      <p className="text-xs text-stone-500">💨 Wind</p>
                      <p className="font-semibold text-stone-800">
                        {windKmh != null ? `${Math.round(Number(windKmh))} km/h` : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-stone-50 p-3 text-center">
                      <p className="text-xs text-stone-500">💧 Humidity</p>
                      <p className="font-semibold text-stone-800">
                        {current?.relative_humidity_2m != null ? `${current.relative_humidity_2m}%` : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-stone-50 p-3 text-center">
                      <p className="text-xs text-stone-500">🌡️ Feels like</p>
                      <p className="font-semibold text-stone-800">
                        {feelsLike != null
                          ? `${Math.round(Number(feelsLike))}°C`
                          : temp != null
                            ? `${Math.round(temp - (Number(current?.relative_humidity_2m) > 75 ? 1.5 : 0))}°C`
                            : "—"}
                      </p>
                    </div>
                  </div>
                  {daily?.time?.length ? (
                    <div className="mt-6">
                      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">7-day outlook</p>
                      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                        {daily.time.slice(0, 7).map((t, i) => {
                          const d = new Date(t);
                          const day = d.toLocaleDateString(undefined, { weekday: "short" });
                          const dc = daily.weather_code?.[i];
                          const tmax = daily.temperature_2m_max?.[i];
                          const tmin = daily.temperature_2m_min?.[i];
                          return (
                            <div
                              key={t}
                              className="min-w-[4.5rem] flex-shrink-0 rounded-xl bg-stone-50 p-3 text-center"
                            >
                              <p className="text-[11px] font-medium text-stone-600">{day}</p>
                              <p className="text-2xl leading-tight">{weatherEmojiFromCode(dc)}</p>
                              <p className="text-xs font-semibold text-stone-800">
                                {tmax != null ? `${Math.round(tmax)}°` : "—"}
                              </p>
                              <p className="text-[10px] text-stone-500">
                                {tmin != null ? `${Math.round(tmin)}°` : ""}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold text-stone-900">Things to Do</h2>
                <div className="flex flex-wrap gap-2">
                  {activityTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setActivityFilter(t)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold",
                        activityFilter === t
                          ? "border-[#2d6a4f] bg-[#f0faf5] text-[#2d6a4f]"
                          : "border-stone-200 bg-white text-stone-600",
                      )}
                    >
                      {t === "ALL" ? "All" : ACTIVITY_TYPE_META[t]?.label || t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {filteredActivities.map((a) => (
                  <ActivityCard
                    key={a.id}
                    activity={{ ...a, cityName: city.name, city }}
                    onAdd={() => setActivityPick(a)}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-stone-900">
                  Travelers are saying about {city.name}
                </h2>
                <Link
                  to={`/community?tag=${encodeURIComponent(city.name)}`}
                  className="text-sm font-semibold text-[#2d6a4f] hover:underline"
                >
                  See all posts →
                </Link>
              </div>
              {posts.length === 0 ? (
                <p className="mt-4 text-sm text-stone-500">No community posts with this tag yet.</p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-1">
                  {posts.map((p) => (
                    <PostCard key={p.id} post={p} compact hideFollow />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="font-display text-lg font-semibold text-stone-900">About {city.name}</h3>
              <p className="mt-3 text-sm text-stone-700">
                <span className="mr-2 text-lg">{flag}</span>
                {city.country}
              </p>
              {city.region ? <p className="mt-1 text-sm text-stone-600">Region: {city.region}</p> : null}
              <p className="mt-2 text-sm text-stone-600">
                Cost profile: <strong>{costBucket(city.costIndex)}</strong>
              </p>
              {city.latitude != null && city.longitude != null ? (
                <p className="mt-2 text-xs text-stone-400">
                  {city.latitude.toFixed(4)}, {city.longitude.toFixed(4)}
                </p>
              ) : null}
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-[#2d6a4f]">Plan a stop here</h3>
              <div className="mt-4 space-y-3">
                <div className="space-y-2">
                  <Label>Your trip</Label>
                  <Select value={tripId} onValueChange={setTripId}>
                    <SelectTrigger className="rounded-xl border-stone-200">
                      <SelectValue placeholder="Select trip" />
                    </SelectTrigger>
                    <SelectContent>
                      {trips.map((t) => (
                        <SelectItem key={t.id} value={String(t.id)}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Arrival</Label>
                    <Input type="date" value={arrival} onChange={(e) => setArrival(e.target.value)} className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label>Departure</Label>
                    <Input type="date" value={departure} onChange={(e) => setDeparture(e.target.value)} className="rounded-xl" />
                  </div>
                </div>
                <Button
                  type="button"
                  className="h-11 w-full rounded-xl bg-[#2d6a4f] font-semibold"
                  disabled={stopBusy}
                  onClick={addStop}
                >
                  Add as Stop
                </Button>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="font-display text-lg font-semibold text-stone-900">
                Trips that include {city.name}
              </h3>
              <ul className="mt-3 space-y-3">
                {tripsPublic.length === 0 ? (
                  <li className="text-sm text-stone-500">No public trips yet.</li>
                ) : (
                  tripsPublic.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 border-b border-stone-100 pb-3 last:border-0">
                      <AppImage
                        type="avatar"
                        src={t.user?.avatar || undefined}
                        alt={t.user?.name || "Traveler"}
                        className="h-9 w-9 rounded-full object-cover"
                        wrapperClassName="h-9 w-9 rounded-full"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-stone-800">{t.name}</p>
                        <p className="text-xs text-stone-500">{formatDateRange(t.startDate, t.endDate)}</p>
                      </div>
                      <Link
                        to={`/share/${t.id}`}
                        className="shrink-0 text-xs font-semibold text-[#2d6a4f] hover:underline"
                      >
                        View
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={Boolean(activityPick)}
        onOpenChange={(o) => {
          if (!o) {
            setActivityPick(null);
            setActivityTripId("");
            setStopPickId("");
          }
        }}
      >
        <DialogContent className="rounded-2xl border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Add to your itinerary</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-stone-600">{activityPick?.name}</p>
          <div className="space-y-2">
            <Label>Trip</Label>
            <Select
              value={activityTripId}
              onValueChange={(v) => {
                setActivityTripId(v);
                setStopPickId("");
              }}
            >
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Choose trip" />
              </SelectTrigger>
              <SelectContent>
                {trips.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Stop in {city.name}</Label>
            <Select value={stopPickId} onValueChange={setStopPickId}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder={stopsForCity.length ? "Choose stop" : "Add this city to the trip first"} />
              </SelectTrigger>
              <SelectContent>
                {stopsForCity.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {formatDateRange(s.arrivalDate, s.departureDate)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="secondary" type="button" className="rounded-xl" onClick={() => setActivityPick(null)}>
              Cancel
            </Button>
            <Button type="button" className="rounded-xl" disabled={addActBusy} onClick={addActivityToStop}>
              Add to Stop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
