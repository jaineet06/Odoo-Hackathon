import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { FileDown } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { cn, formatMoney } from "@/lib/utils.js";
import { usePDFExport } from "@/hooks/usePDFExport.js";

const CITY_COLORS = ["#2d6a4f", "#e76f51", "#f4a261", "#6366f1", "#8b5cf6"];

const TYPE_EMOJI = {
  FOOD: "🍽️",
  SIGHTSEEING: "🏛️",
  ADVENTURE: "🏔️",
  TRANSPORT: "✈️",
  STAY: "🏨",
  SHOPPING: "🛍️",
  OTHER: "📍",
};

function stripTime(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function nightsBetween(arrival, departure) {
  const a = stripTime(arrival);
  const b = stripTime(departure);
  const n = Math.round((b - a) / 86400000);
  return Math.max(0, n);
}

function dateKey(d) {
  return new Date(d).toISOString().slice(0, 10);
}

function inRange(day, start, end) {
  const t = stripTime(day).getTime();
  return t >= stripTime(start).getTime() && t <= stripTime(end).getTime();
}

export default function ItineraryView({ readOnly = false, embedded = false, tripData }) {
  const { tripId } = useParams();
  const [viewMode, setViewMode] = useState("timeline");
  const { exportPDF, exporting } = usePDFExport();

  const fetchTrip = useCallback(async () => {
    if (tripData) return tripData;
    return unwrap(api.get(`/trips/${tripId}`));
  }, [tripData, tripId]);
  const { data: trip, loading } = useFetch(fetchTrip, [tripData, tripId]);

  const activitiesByDay = useMemo(() => {
    if (!trip?.stops) return {};
    const map = {};
    for (const stop of trip.stops) {
      for (const sa of stop.activities || []) {
        const d = sa.scheduledAt ? new Date(sa.scheduledAt) : new Date(stop.arrivalDate);
        const key = d.toISOString().slice(0, 10);
        if (!map[key]) map[key] = [];
        map[key].push({ ...sa, stop });
      }
    }
    return map;
  }, [trip]);

  const tripStart = trip?.startDate ? new Date(trip.startDate) : null;
  const tripEnd = trip?.endDate ? new Date(trip.endDate) : null;

  if (loading || !trip) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const modeToggle = (
    <div className="inline-flex gap-1 rounded-full border border-stone-200 bg-stone-50/90 p-1 shadow-sm">
      <Button
        type="button"
        size="sm"
        variant={viewMode === "timeline" ? "primary" : "ghost"}
        className="rounded-full px-5"
        onClick={() => setViewMode("timeline")}
      >
        Timeline
      </Button>
      <Button
        type="button"
        size="sm"
        variant={viewMode === "calendar" ? "primary" : "ghost"}
        className="rounded-full px-5"
        onClick={() => setViewMode("calendar")}
      >
        Calendar
      </Button>
    </div>
  );

  return (
    <div className={cn("space-y-6", !embedded && !readOnly && "page-enter")}>
      {readOnly ? <div className="flex justify-end">{modeToggle}</div> : null}
      {!readOnly && !embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <PageHeader title="Itinerary" description="Timeline and calendar for your trip." />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={FileDown}
              loading={exporting}
              disabled={exporting}
              onClick={() => exportPDF(trip.id, trip.name)}
            >
              Export PDF
            </Button>
            {modeToggle}
          </div>
        </div>
      ) : !readOnly && embedded ? (
        <div className="flex flex-wrap justify-end gap-2">
          {modeToggle}
        </div>
      ) : null}

      {viewMode === "timeline" ? (
        <TimelinePremium trip={trip} />
      ) : (
        <CalendarPremium
          trip={trip}
          activitiesByDay={activitiesByDay}
          tripStart={tripStart}
          tripEnd={tripEnd}
        />
      )}
    </div>
  );
}

function TimelinePremium({ trip }) {
  const stops = (trip.stops || []).slice().sort((a, b) => a.order - b.order);

  if (stops.length === 0) {
    return (
      <div className="card rounded-2xl border border-dashed border-stone-300 bg-white px-8 py-14 text-center shadow-sm">
        <p className="font-display text-lg font-semibold text-[#1a1a2e]">No stops on this itinerary</p>
        <p className="mt-2 text-sm text-stone-500">Add cities in the itinerary builder to see your route here.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white/90 p-4 shadow-md ring-1 ring-stone-100 sm:p-6 md:p-8">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">Trip route</p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#1a1a2e]">City timeline</h2>
          <p className="mt-1 text-sm text-stone-500">{stops.length} stops · drag-free overview</p>
        </div>
      </div>

      <div className="relative">
        <div
          className="absolute left-[21px] top-3 hidden w-[3px] rounded-full md:block md:bottom-3 md:top-3"
          style={{
            background: "linear-gradient(180deg, #2d6a4f 0%, #52b788 48%, #e5e7eb 100%)",
          }}
          aria-hidden
        />

        <div className="space-y-10 md:space-y-14">
          {stops.map((stop, idx) => {
            const city = stop.city?.name || "City";
            const country = stop.city?.country || "";
            const nights = nightsBetween(stop.arrivalDate, stop.departureDate);
            const accent = CITY_COLORS[idx % CITY_COLORS.length];
            let stopTotal = 0;
            for (const sa of stop.activities || []) {
              stopTotal += Number(sa.activity?.cost) || 0;
            }
            const initial = city.trim().charAt(0) ? city.trim().charAt(0).toUpperCase() : "?";

            return (
              <div key={stop.id} className="relative flex flex-col gap-4 md:flex-row md:gap-8">
                <div className="flex shrink-0 items-start gap-3 md:block md:w-14 md:justify-items-center md:px-0">
                  <div
                    className="relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-[0_4px_16px_rgba(0,0,0,0.12)] ring-4 ring-white md:mx-auto"
                    style={{ backgroundColor: accent }}
                    aria-hidden
                  >
                    {initial}
                  </div>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-stone-600 md:hidden">
                    {idx + 1}/{stops.length}
                  </span>
                </div>

                <div
                  className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-white to-stone-50/80 shadow-[0_2px_20px_rgba(0,0,0,0.04)]"
                  style={{ boxShadow: `inset 4px 0 0 0 ${accent}`, borderLeftWidth: 0 }}
                >
                  <div className="border-b border-stone-100 bg-white/70 px-5 py-4 backdrop-blur-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f0faf5] text-xs font-bold text-[#2d6a4f] md:flex">
                            {idx + 1}
                          </span>
                          <h3 className="font-display text-xl font-bold text-[#1a1a2e]">{city}</h3>
                        </div>
                        {country ? <p className="mt-1 text-sm font-medium text-stone-500">{country}</p> : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#f0faf5] px-3 py-1 text-xs font-semibold text-[#1b4332] ring-1 ring-[#2d6a4f]/15">
                          {new Date(stop.arrivalDate).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                          {" → "}
                          {new Date(stop.departureDate).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200/60">
                          {nights} {nights === 1 ? "night" : "nights"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-stone-100/80 px-2 py-1 sm:px-3">
                    {(stop.activities || []).length === 0 ? (
                      <p className="py-8 text-center text-sm text-stone-500">No activities scheduled for this stop.</p>
                    ) : (
                      (stop.activities || []).map((sa, actIdx) => {
                        const type = sa.activity?.type || "OTHER";
                        const meta = ACTIVITY_TYPE_META[type] || ACTIVITY_TYPE_META.OTHER;
                        const em = TYPE_EMOJI[type] || TYPE_EMOJI.OTHER;
                        return (
                          <div
                            key={sa.id}
                            className={cn(
                              "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-3",
                              actIdx % 2 === 0 ? "bg-transparent" : "rounded-xl bg-white/90",
                            )}
                          >
                            <div className="flex items-center gap-3 sm:w-[52px] sm:justify-center sm:px-0">
                              <span
                                className={cn(
                                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg shadow-inner",
                                  meta.chipClass,
                                )}
                              >
                                {em}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] font-semibold text-[#1a1a2e]">{sa.activity?.name}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                                {sa.scheduledAt ? (
                                  <span className="font-medium text-stone-600">
                                    {new Date(sa.scheduledAt).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                ) : (
                                  <span>Flexible timing</span>
                                )}
                                {sa.activity?.duration ? (
                                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200/80">
                                    {sa.activity.duration} min
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <span className="shrink-0 text-right text-base font-bold tabular-nums text-[#1b4332] sm:min-w-[5rem]">
                              {formatMoney(sa.activity?.cost)}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 bg-[#fafaf9]/90 px-5 py-3">
                    <span className="text-sm font-medium text-stone-600">Stop subtotal</span>
                    <span className="text-lg font-bold tabular-nums text-[#2d6a4f]">{formatMoney(stopTotal)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CalendarPremium({ trip, activitiesByDay, tripStart, tripEnd }) {
  const [cursor, setCursor] = useState(() => {
    const t = tripStart || new Date();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [popover, setPopover] = useState(null);

  const stops = useMemo(
    () => (trip.stops || []).slice().sort((a, b) => a.order - b.order),
    [trip.stops],
  );

  const stopColor = useMemo(() => {
    const m = new Map();
    stops.forEach((s, i) => m.set(s.id, CITY_COLORS[i % CITY_COLORS.length]));
    return m;
  }, [stops]);

  function stopForDate(day) {
    if (!tripStart || !tripEnd) return null;
    const t = stripTime(day).getTime();
    for (const s of stops) {
      const a = stripTime(s.arrivalDate).getTime();
      const b = stripTime(s.departureDate).getTime();
      if (t >= a && t <= b) return s;
    }
    return null;
  }

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const label = cursor.toLocaleString(undefined, { month: "long", year: "numeric" });

  const cy = cursor.getFullYear();
  const cm = cursor.getMonth();
  const sy = tripStart?.getFullYear() ?? 0;
  const sm = tripStart?.getMonth() ?? 0;
  const ey = tripEnd?.getFullYear() ?? 0;
  const em = tripEnd?.getMonth() ?? 0;
  const canPrev = tripStart ? cy > sy || (cy === sy && cm > sm) : false;
  const canNext = tripEnd ? cy < ey || (cy === ey && cm < em) : false;

  const firstDow = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
  }

  const today = stripTime(new Date()).getTime();

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canPrev}
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
        >
          ← Prev
        </Button>
        <h3 className="font-display text-xl font-semibold text-[#1a1a2e]">{label}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canNext}
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
        >
          Next →
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-px bg-stone-100">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            className="bg-white py-3 text-center text-xs font-medium uppercase tracking-widest text-stone-400"
          >
            {d}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (!day) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-[100px] bg-stone-50/50"
              />
            );
          }
          const key = dateKey(day);
          const items = activitiesByDay[key] || [];
          const stop = stopForDate(day);
          const inTrip = tripStart && tripEnd && inRange(day, tripStart, tripEnd);
          const isToday = stripTime(day).getTime() === today;
          const color = stop ? stopColor.get(stop.id) : null;
          const shown = items.slice(0, 2);
          const more = items.length - shown.length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => items.length > 0 && setPopover({ day, items })}
              className={cn(
                "min-h-[100px] border border-stone-100 bg-white p-1.5 text-left transition-colors hover:bg-stone-50",
                items.length > 0 && "cursor-pointer",
              )}
            >
              <div className="flex justify-end">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-sm",
                    isToday && "bg-green-600 text-white",
                    !isToday && inTrip && "bg-green-50 text-green-700",
                    !isToday && !inTrip && "text-stone-600",
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
              {stop && color ? (
                <div className="mt-1 border-t-[3px] pt-1" style={{ borderColor: color }}>
                  <p className="truncate text-xs text-stone-500">{stop.city?.name}</p>
                </div>
              ) : null}
              <div className="mt-1 space-y-0.5">
                {shown.map((sa) => {
                  const type = sa.activity?.type || "OTHER";
                  const em = TYPE_EMOJI[type] || TYPE_EMOJI.OTHER;
                  return (
                    <div key={sa.id} className="flex items-center gap-1 truncate text-[10px] text-stone-600">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2d6a4f]" />
                      <span className="truncate">
                        {em} {sa.activity?.name}
                      </span>
                    </div>
                  );
                })}
                {more > 0 ? (
                  <p className="text-[10px] font-semibold text-[#2d6a4f]">+{more} more</p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 border-t border-stone-100 pt-4">
        <p className="w-full text-xs font-semibold uppercase tracking-wide text-stone-400">Cities</p>
        {stops.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 text-sm text-stone-600">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: CITY_COLORS[i % CITY_COLORS.length] }} />
            {s.city?.name}
          </div>
        ))}
      </div>

      {popover ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal
          onClick={() => setPopover(null)}
        >
          <div
            className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-lg font-semibold text-[#1a1a2e]">
                {popover.day.toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h4>
              <Button type="button" variant="outline" size="sm" onClick={() => setPopover(null)}>
                Close
              </Button>
            </div>
            <ul className="mt-4 space-y-3">
              {popover.items.map((sa) => {
                const type = sa.activity?.type || "OTHER";
                const em = TYPE_EMOJI[type] || TYPE_EMOJI.OTHER;
                return (
                  <li
                    key={sa.id}
                    className="rounded-xl border border-stone-100 bg-stone-50/80 px-3 py-2 text-sm"
                  >
                    <p className="font-medium text-[#1a1a2e]">
                      {em} {sa.activity?.name}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatMoney(sa.activity?.cost)}
                      {sa.scheduledAt
                        ? ` · ${new Date(sa.scheduledAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                        : ""}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
