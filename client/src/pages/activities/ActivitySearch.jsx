import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ChevronRight, Filter } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { ActivityCard } from "@/components/common/ActivityCard.jsx";
import { SkeletonCard } from "@/components/common/SkeletonCard.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Slider } from "@/components/ui/slider.jsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatMoney } from "@/lib/utils.js";

const TYPES = [
  "ALL",
  "SIGHTSEEING",
  "FOOD",
  "ADVENTURE",
  "SHOPPING",
  "TRANSPORT",
  "STAY",
  "OTHER",
];

function activityCostBucket(a) {
  const c = Number(a.cost) || 0;
  if (c <= 0) return "Free";
  if (c < 2000) return "Under ₹2,000";
  if (c <= 10000) return "₹2,000 — ₹10,000";
  return "₹10,000+";
}

function durationBucket(a) {
  const d = Number(a.duration) || 0;
  if (d < 60) return "Under 1 hr";
  if (d <= 180) return "1–3 hrs";
  if (d <= 360) return "Half day";
  return "Full day";
}

export default function ActivitySearch() {
  const [tab, setTab] = useState("ALL");
  const [costRange, setCostRange] = useState([0, 20000]);
  const [groupBy, setGroupBy] = useState("none");
  const [openSections, setOpenSections] = useState({});
  const [picker, setPicker] = useState(null);
  const [tripId, setTripId] = useState("");
  const [stopId, setStopId] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchActivities = useCallback(async () => {
    const params = {};
    if (tab !== "ALL") params.type = tab;
    return unwrap(api.get("/activities", { params }));
  }, [tab]);

  const { data: activities, loading } = useFetch(fetchActivities, [tab]);

  const fetchTrips = useCallback(() => unwrap(api.get("/trips")), []);
  const { data: trips } = useFetch(fetchTrips, []);

  const selectedTrip = useMemo(
    () => (trips || []).find((t) => String(t.id) === tripId),
    [trips, tripId]
  );

  const fetchStops = useCallback(async () => {
    if (!tripId) return [];
    return unwrap(api.get(`/trips/${tripId}/stops`));
  }, [tripId]);

  const { data: stops } = useFetch(fetchStops, [tripId]);

  const filtered = useMemo(() => {
    const list = activities || [];
    const [min, max] = costRange;
    return list.filter((a) => {
      const c = Number(a.cost) || 0;
      return c >= min && c <= max;
    });
  }, [activities, costRange]);

  const grouped = useMemo(() => {
    if (groupBy === "none") return { All: filtered };
    const buckets = {};
    for (const a of filtered) {
      let key = "Other";
      if (groupBy === "type") key = a.type || "OTHER";
      if (groupBy === "cost") key = activityCostBucket(a);
      if (groupBy === "duration") key = durationBucket(a);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(a);
    }
    return buckets;
  }, [filtered, groupBy]);

  const sectionKeys = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

  useEffect(() => {
    if (groupBy === "none") return;
    setOpenSections((prev) => {
      const next = { ...prev };
      for (const k of sectionKeys) {
        if (next[k] === undefined) next[k] = true;
      }
      return next;
    });
  }, [groupBy, sectionKeys.join("|")]);

  async function attachActivity() {
    if (!picker || !stopId) {
      toast.error("Pick a stop");
      return;
    }
    setBusy(true);
    try {
      await unwrap(
        api.post(`/stops/${stopId}/activities`, {
          activityId: picker.id,
        })
      );
      toast.success("Linked to stop");
      setPicker(null);
      setTripId("");
      setStopId("");
    } catch {
      /* toast */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader
        title="Activity catalog"
        description="Filter master activities and attach them to any stop on your trips."
      />

      <div className="rounded-[20px] border border-stone-200 bg-white p-4 shadow-card">
        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-soft">
          <Filter className="h-4 w-4 text-brand" />
          Cost range (INR)
          <span className="tabular-nums text-ink">
            {formatMoney(costRange[0])} — {formatMoney(costRange[1])}
          </span>
        </div>
        <Slider
          min={0}
          max={50000}
          step={500}
          value={costRange}
          onValueChange={setCostRange}
          className="max-w-xl"
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-2 rounded-xl border border-stone-200 bg-white p-2 shadow-sm">
          {TYPES.map((t) => (
            <Button
              key={t}
              type="button"
              size="sm"
              variant={tab === t ? "default" : "ghost"}
              className={
                tab === t ? "rounded-xl" : "rounded-xl text-muted-soft"
              }
              onClick={() => setTab(t)}
            >
              {t === "ALL" ? "All" : t.charAt(0) + t.slice(1).toLowerCase()}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-soft">Group by</span>
          <Select value={groupBy} onValueChange={setGroupBy}>
            <SelectTrigger className="w-[200px] rounded-xl border-stone-200 bg-white text-black">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="type">Type</SelectItem>
              <SelectItem value="cost">Cost range</SelectItem>
              <SelectItem value="duration">Duration</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Filter}
            title="No activities"
            description="Relax filters or pick another type."
          />
        ) : groupBy === "none" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((a) => (
              <ActivityCard
                key={a.id}
                activity={a}
                onAdd={() => setPicker(a)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {sectionKeys.map((key) => {
              const list = grouped[key] || [];
              const open = openSections[key] !== false;
              return (
                <div
                  key={key}
                  className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card"
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-stone-50"
                    onClick={() =>
                      setOpenSections((o) => ({
                        ...o,
                        [key]: !open,
                      }))
                    }
                  >
                    <span className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                      {open ? (
                        <ChevronDown className="h-5 w-5 text-brand" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-brand" />
                      )}
                      {key}
                      <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
                        {list.length}
                      </span>
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="border-t border-stone-100"
                      >
                        <div className="grid gap-4 p-4 lg:grid-cols-2">
                          {list.map((a) => (
                            <ActivityCard
                              key={a.id}
                              activity={a}
                              onAdd={() => setPicker(a)}
                            />
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(picker)}
        onOpenChange={(o) => !o && setPicker(null)}
      >
        <DialogContent className="rounded-[20px] border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">
              Add “{picker?.name}” to a stop
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-muted-soft">
                Trip
              </label>
              <Select
                value={tripId}
                onValueChange={(v) => {
                  setTripId(v);
                  setStopId("");
                }}
              >
                <SelectTrigger className="rounded-xl border-stone-200">
                  <SelectValue placeholder="Choose trip" />
                </SelectTrigger>
                <SelectContent>
                  {(trips || []).map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wide text-muted-soft">
                Stop
              </label>
              <Select
                value={stopId}
                onValueChange={setStopId}
                disabled={!tripId}
              >
                <SelectTrigger className="rounded-xl border-stone-200">
                  <SelectValue
                    placeholder={tripId ? "Choose stop" : "Pick a trip first"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {(stops || []).map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.city?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTrip && tripId && (!stops || stops.length === 0) ? (
                <p className="text-xs text-amber-warm">
                  This trip has no stops yet — add cities first.
                </p>
              ) : null}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              type="button"
              className="rounded-xl"
              onClick={() => setPicker(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={busy || !stopId}
              className="rounded-xl"
              onClick={attachActivity}
            >
              Link activity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
