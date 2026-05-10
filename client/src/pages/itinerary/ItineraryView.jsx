import { useCallback, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CalendarDays, Clock, LayoutList } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { cn, formatMoney } from "@/lib/utils.js";

export default function ItineraryView({ readOnly = false, embedded = false, tripData }) {
  const { tripId } = useParams();
  const [mode, setMode] = useState("list");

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
        const d = sa.scheduledAt
          ? new Date(sa.scheduledAt)
          : new Date(stop.arrivalDate);
        const key = d.toISOString().slice(0, 10);
        if (!map[key]) map[key] = [];
        map[key].push({ ...sa, stop });
      }
    }
    return map;
  }, [trip]);

  if (loading || !trip) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!readOnly && !embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <PageHeader title="Itinerary" description="Vertical timeline of every stop and activity." />
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "list" ? "default" : "secondary"}
              size="sm"
              onClick={() => setMode("list")}
            >
              <LayoutList className="mr-2 h-4 w-4" /> List
            </Button>
            <Button
              type="button"
              variant={mode === "calendar" ? "default" : "secondary"}
              size="sm"
              onClick={() => setMode("calendar")}
            >
              <CalendarDays className="mr-2 h-4 w-4" /> Calendar
            </Button>
          </div>
        </div>
      ) : !readOnly && embedded ? (
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant={mode === "list" ? "default" : "secondary"}
            size="sm"
            onClick={() => setMode("list")}
          >
            <LayoutList className="mr-2 h-4 w-4" /> List
          </Button>
          <Button
            type="button"
            variant={mode === "calendar" ? "default" : "secondary"}
            size="sm"
            onClick={() => setMode("calendar")}
          >
            <CalendarDays className="mr-2 h-4 w-4" /> Calendar
          </Button>
        </div>
      ) : null}

      {mode === "list" || readOnly ? (
        <TimelineList trip={trip} />
      ) : (
        <CalendarMonth start={trip.startDate} end={trip.endDate} activitiesByDay={activitiesByDay} />
      )}
    </div>
  );
}

function TimelineList({ trip }) {
  const lineRef = useRef(null);

  useGSAP(
    () => {
      if (!lineRef.current) return;
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        { scaleY: 1, duration: 0.9, ease: "power2.out", transformOrigin: "top center" },
      );
    },
    { dependencies: [trip.id] },
  );

  return (
    <div className="relative space-y-8 pl-4">
      <div
        ref={lineRef}
        className="absolute left-[7px] top-3 bottom-10 w-px bg-gradient-to-b from-brand via-brand-light to-transparent"
        style={{ transform: "scaleY(0)", transformOrigin: "top center" }}
      />
      {(trip.stops || [])
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((stop) => (
          <div key={stop.id} className="relative pl-6">
            <div className="absolute -left-[5px] top-2 z-[1] h-3 w-3 rounded-full border-2 border-brand bg-white shadow-[0_0_0_4px_rgba(45,106,79,0.15)]" />
            <div className="rounded-[20px] border border-stone-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-brand">City</p>
                  <h3 className="font-display text-xl font-semibold text-ink">{stop.city?.name}</h3>
                  <p className="text-sm text-muted-soft">{stop.city?.country}</p>
                </div>
                <p className="text-xs text-muted-light">
                  {new Date(stop.arrivalDate).toLocaleDateString()} —{" "}
                  {new Date(stop.departureDate).toLocaleDateString()}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(stop.activities || []).map((sa) => {
                  const meta = ACTIVITY_TYPE_META[sa.activity?.type] || ACTIVITY_TYPE_META.OTHER;
                  return (
                    <div
                      key={sa.id}
                      className={cn(
                        "flex min-w-[200px] flex-1 flex-col rounded-xl border px-3 py-2 text-xs sm:text-sm",
                        meta.chipClass,
                      )}
                    >
                      <span className="font-semibold text-ink">{sa.activity?.name}</span>
                      <span className="mt-1 inline-flex items-center gap-2 text-[11px] text-muted-soft">
                        <Clock className="h-3 w-3" />
                        {sa.scheduledAt
                          ? new Date(sa.scheduledAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Flexible"}
                        <span className="text-muted-light">·</span>
                        {formatMoney(sa.activity?.cost)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}

function CalendarMonth({ start, end, activitiesByDay }) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const monthLabel = cursor.toLocaleString(undefined, { month: "long", year: "numeric" });

  const days = [];
  const pad = (cursor.getDay() + 6) % 7;
  for (let i = 0; i < pad; i++) days.push(null);
  while (cursor.getMonth() === new Date(start).getMonth()) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return (
    <div className="rounded-[20px] border border-stone-200 bg-white p-4 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">{monthLabel}</p>
        <p className="text-xs text-muted-soft">Dots show scheduled activities</p>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-[11px] text-muted-soft">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="pb-2 font-medium">
            {d}
          </div>
        ))}
        {days.map((d, idx) => {
          if (!d) return <div key={`pad-${idx}`} />;
          const key = d.toISOString().slice(0, 10);
          const inRange = d >= new Date(startDate.toDateString()) && d <= endDate;
          const items = activitiesByDay[key] || [];
          return (
            <div
              key={key}
              className={cn(
                "flex min-h-[64px] flex-col rounded-xl border border-stone-100 bg-input p-1 text-[11px] text-ink",
                !inRange && "opacity-40",
              )}
            >
              <span className="text-[10px] text-muted-light">{d.getDate()}</span>
              <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                {items.slice(0, 3).map((sa) => (
                  <span
                    key={sa.id}
                    className="h-1.5 w-1.5 rounded-full bg-brand"
                    title={sa.activity?.name}
                  />
                ))}
                {items.length > 3 ? (
                  <span className="text-[9px] text-muted-light">+{items.length - 3}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
