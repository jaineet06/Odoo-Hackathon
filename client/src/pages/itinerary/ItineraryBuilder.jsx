import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.jsx";
import { ScrollArea } from "@/components/ui/scroll-area.jsx";
import { Separator } from "@/components/ui/separator.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import { cn, formatDateRange, formatMoney } from "@/lib/utils.js";

function tempId() {
  return `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function nightsBetween(arrival, departure) {
  const a = new Date(arrival);
  const d = new Date(departure);
  const n = Math.round((d - a) / 86400000);
  return Math.max(0, n);
}

function SortableStop({ stop, expanded, onToggle, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stop.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-[20px] border border-stone-200 bg-white shadow-card"
    >
      <div className="flex items-center gap-2 border-b border-stone-100 px-3 py-3">
        <button
          type="button"
          className="cursor-grab rounded-lg p-1 text-muted-soft hover:bg-stone-50"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>
        <button type="button" className="flex flex-1 items-center gap-2 text-left" onClick={() => onToggle(stop.id)}>
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <MapPin className="h-4 w-4 text-brand" />
          <div className="flex-1">
            <p className="font-semibold text-ink">{stop.city?.name}</p>
            <p className="text-xs text-muted-soft">{formatDateRange(stop.arrivalDate, stop.departureDate)}</p>
          </div>
        </button>
      </div>
      {expanded ? <div className="space-y-3 px-4 pb-4 pt-2">{children}</div> : null}
    </div>
  );
}

function PreviewPanel({ stops }) {
  const total = useMemo(() => {
    let sum = 0;
    for (const s of stops || []) {
      for (const sa of s.activities || []) {
        sum += Number(sa.activity?.cost) || 0;
      }
    }
    return sum;
  }, [stops]);

  if (!stops?.length) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-[20px] border border-dashed border-stone-200 bg-white p-8 text-center shadow-inner">
        <p className="font-display text-lg text-muted-soft">Add your first stop to see the preview</p>
        <p className="mt-2 text-sm text-muted-light">Changes sync when you hit Save itinerary.</p>
      </div>
    );
  }

  return (
    <div className="relative rounded-[20px] border border-stone-200 bg-white p-5 shadow-card">
      <div className="pointer-events-none absolute left-[31px] top-10 bottom-16 w-px bg-gradient-to-b from-brand via-brand-light to-brand/20" />
      <ul className="relative space-y-8">
        {stops.map((stop) => (
          <li key={stop.id} className="relative flex gap-4 pl-2">
            <div className="relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-brand bg-white shadow-sm ring-4 ring-brand/10" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl font-semibold text-ink">
                {stop.city?.name}
                <span className="ml-2 text-base font-normal text-muted-soft">{stop.city?.country}</span>
              </p>
              <p className="mt-1 inline-flex rounded-full bg-input px-3 py-1 text-xs font-medium text-ink">
                {formatDateRange(stop.arrivalDate, stop.departureDate)}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-soft">
                {nightsBetween(stop.arrivalDate, stop.departureDate)} nights
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(stop.activities || []).map((sa) => {
                  const meta = ACTIVITY_TYPE_META[sa.activity?.type] || ACTIVITY_TYPE_META.OTHER;
                  return (
                    <span
                      key={sa.id || sa.activity?.id}
                      className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", meta.chipClass)}
                    >
                      {sa.activity?.name}
                    </span>
                  );
                })}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex items-center justify-between border-t border-stone-100 pt-4">
        <span className="text-sm font-medium text-muted-soft">Estimated activity spend</span>
        <span className="font-display text-xl font-semibold text-brand">{formatMoney(total)}</span>
      </div>
    </div>
  );
}

export default function ItineraryBuilder() {
  const { tripId } = useParams();
  const [expanded, setExpanded] = useState({});
  const [stopModal, setStopModal] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const debouncedCity = useDebounce(cityQuery, 300);
  const [pickedCity, setPickedCity] = useState(null);
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [activityModalStop, setActivityModalStop] = useState(null);
  const [activityQuery, setActivityQuery] = useState("");
  const debouncedAct = useDebounce(activityQuery, 300);
  const [pendingDeleteStop, setPendingDeleteStop] = useState(null);
  const [busy, setBusy] = useState(false);

  const [localStops, setLocalStops] = useState(null);
  const [dirty, setDirty] = useState(false);
  const baselineRef = useRef([]);

  const fetchStops = useCallback(() => unwrap(api.get(`/trips/${tripId}/stops`)), [tripId]);
  const { data: stops, loading, refetch } = useFetch(fetchStops, [tripId]);

  useEffect(() => {
    if (!stops) return;
    if (!dirty) {
      const copy = JSON.parse(JSON.stringify(stops));
      setLocalStops(copy);
      baselineRef.current = JSON.parse(JSON.stringify(stops));
    }
  }, [stops, dirty]);

  const fetchCities = useCallback(async () => {
    if (!debouncedCity.trim()) return [];
    return unwrap(
      api.get("/cities", {
        params: { search: debouncedCity },
      }),
    );
  }, [debouncedCity]);

  const { data: cityResults } = useFetch(fetchCities, [debouncedCity]);

  const fetchActivities = useCallback(async () => {
    if (!activityModalStop) return [];
    return unwrap(
      api.get("/activities", {
        params: {
          cityId: activityModalStop.cityId,
          search: debouncedAct.trim() || undefined,
        },
      }),
    );
  }, [activityModalStop, debouncedAct]);

  const { data: activityResults } = useFetch(fetchActivities, [activityModalStop?.id, debouncedAct]);

  const orderedIds = useMemo(() => (localStops || []).map((s) => s.id), [localStops]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function markDirty() {
    setDirty(true);
  }

  function onDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id || !localStops) return;
    const oldIndex = localStops.findIndex((s) => s.id === active.id);
    const newIndex = localStops.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    setLocalStops(arrayMove(localStops, oldIndex, newIndex));
    markDirty();
  }

  function addStopLocal() {
    if (!pickedCity || !arrival || !departure) {
      toast.error("Pick a city and dates");
      return;
    }
    const row = {
      id: tempId(),
      cityId: pickedCity.id,
      city: pickedCity,
      arrivalDate: new Date(arrival).toISOString(),
      departureDate: new Date(departure).toISOString(),
      activities: [],
    };
    setLocalStops((prev) => [...(prev || []), row]);
    markDirty();
    toast.success("Stop added — remember to save");
    setStopModal(false);
    setPickedCity(null);
    setCityQuery("");
    setArrival("");
    setDeparture("");
  }

  function addActivityLocal(activity) {
    if (!activityModalStop) return;
    const link = {
      id: tempId(),
      activityId: activity.id,
      activity,
    };
    setLocalStops((prev) =>
      (prev || []).map((s) =>
        s.id === activityModalStop.id
          ? { ...s, activities: [...(s.activities || []), link] }
          : s,
      ),
    );
    markDirty();
    toast.success("Activity attached locally — save to sync");
    setActivityModalStop(null);
    setActivityQuery("");
  }

  function removeStopActivity(stop, sa) {
    setLocalStops((prev) =>
      (prev || []).map((s) =>
        s.id === stop.id
          ? { ...s, activities: (s.activities || []).filter((x) => x.id !== sa.id) }
          : s,
      ),
    );
    markDirty();
  }

  function removeStop(stop) {
    setLocalStops((prev) => (prev || []).filter((s) => s.id !== stop.id));
    markDirty();
    setPendingDeleteStop(null);
    toast.success("Stop removed locally — save to sync");
  }

  async function saveAll() {
    if (!localStops) return;
    setBusy(true);
    try {
      const baseline = baselineRef.current || [];

      for (const b of baseline) {
        if (typeof b.id === "number" && !localStops.find((s) => s.id === b.id)) {
          await unwrap(api.delete(`/trips/${tripId}/stops/${b.id}`));
        }
      }

      for (const s of localStops) {
        if (typeof s.id !== "number") continue;
        const b = baseline.find((x) => x.id === s.id);
        if (!b) continue;
        const arr = new Date(s.arrivalDate).toISOString();
        const dep = new Date(s.departureDate).toISOString();
        const barr = new Date(b.arrivalDate).toISOString();
        const bdep = new Date(b.departureDate).toISOString();
        if (arr !== barr || dep !== bdep || b.cityId !== s.city?.id) {
          await unwrap(
            api.put(`/trips/${tripId}/stops/${s.id}`, {
              cityId: s.city.id,
              arrivalDate: arr,
              departureDate: dep,
            }),
          );
        }
      }

      let working = [...localStops];
      for (let i = 0; i < working.length; i++) {
        const s = working[i];
        if (typeof s.id === "number") continue;
        const created = await unwrap(
          api.post(`/trips/${tripId}/stops`, {
            cityId: s.city.id,
            arrivalDate: new Date(s.arrivalDate).toISOString(),
            departureDate: new Date(s.departureDate).toISOString(),
          }),
        );
        working[i] = { ...created, activities: s.activities || [] };
      }

      const orderedIds = working.map((s) => s.id).filter((id) => typeof id === "number");
      if (orderedIds.length) {
        await unwrap(api.put(`/trips/${tripId}/stops/reorder`, { orderedIds }));
      }

      const baselineMap = new Map(baseline.map((s) => [s.id, s]));

      for (const s of working) {
        if (typeof s.id !== "number") continue;
        const baseStop = baselineMap.get(s.id) || { activities: [] };
        const oldActs = baseStop.activities || [];
        const newActs = s.activities || [];

        const newIds = new Set(newActs.map((sa) => sa.activityId || sa.activity?.id).filter(Boolean));

        for (const sa of oldActs) {
          const aid = sa.activityId || sa.activity?.id;
          if (!newIds.has(aid)) {
            await unwrap(api.delete(`/stops/${s.id}/activities/${sa.id}`));
          }
        }

        const oldIdSet = new Set(oldActs.map((sa) => sa.activityId || sa.activity?.id));
        for (const na of newActs) {
          const aid = na.activityId || na.activity?.id;
          if (aid && !oldIdSet.has(aid)) {
            await unwrap(api.post(`/stops/${s.id}/activities`, { activityId: aid }));
          }
        }
      }

      await refetch();
      setDirty(false);
      toast.success("Itinerary saved");
    } catch {
      /* toast via unwrap */
    } finally {
      setBusy(false);
    }
  }

  function toggle(id) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (loading && !localStops) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-[480px] rounded-2xl" />
        <Skeleton className="h-[480px] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <PageHeader title="Itinerary builder" description="Plan stops locally — save once to sync the server.">
        <Button asChild variant="secondary" className="rounded-xl">
          <Link to={`/trips/${tripId}`}>Back to trip</Link>
        </Button>
        <Button asChild variant="ghost" className="rounded-xl">
          <Link to={`/trips/${tripId}/view`}>Preview page</Link>
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy || !dirty}
          onClick={async () => {
            await refetch();
            setDirty(false);
          }}
        >
          Discard
        </Button>
        <Button type="button" disabled={busy || !dirty} onClick={saveAll} className="rounded-xl">
          {busy ? "Saving…" : "Save itinerary"}
        </Button>
        <Button type="button" onClick={() => setStopModal(true)} className="rounded-xl">
          <Plus className="mr-2 h-4 w-4" /> Add stop
        </Button>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={orderedIds} strategy={verticalListSortingStrategy}>
              {(localStops || []).map((stop) => (
                <SortableStop key={stop.id} stop={stop} expanded={expanded[stop.id]} onToggle={toggle}>
                  <div className="flex justify-between gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-xl"
                      onClick={() => setActivityModalStop(stop)}
                    >
                      Add activity
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setPendingDeleteStop(stop)}>
                      <Trash2 className="h-4 w-4 text-coral" />
                    </Button>
                  </div>
                  <Separator className="my-3 bg-stone-100" />
                  <div className="space-y-2">
                    {(stop.activities || []).map((sa) => {
                      const meta = ACTIVITY_TYPE_META[sa.activity?.type] || ACTIVITY_TYPE_META.OTHER;
                      return (
                        <div
                          key={sa.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-stone-100 bg-input px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-ink">{sa.activity?.name}</p>
                            <p className={cn("mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold", meta.chipClass)}>
                              {meta.label}
                            </p>
                            <p className="mt-1 text-xs text-muted-soft">{formatMoney(sa.activity?.cost)}</p>
                          </div>
                          <Button type="button" size="icon" variant="ghost" onClick={() => removeStopActivity(stop, sa)}>
                            <Trash2 className="h-4 w-4 text-muted-soft" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </SortableStop>
              ))}
            </SortableContext>
          </DndContext>
          {(localStops || []).length === 0 ? (
            <p className="text-sm text-muted-soft">Add a city stop to begin planning this trip.</p>
          ) : null}
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-ink">Live preview</p>
          <ScrollArea className="h-[560px] pr-3">
            <PreviewPanel stops={localStops || []} />
          </ScrollArea>
        </div>
      </div>

      <Dialog open={stopModal} onOpenChange={setStopModal}>
        <DialogContent className="rounded-[20px] border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Add city stop</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Search city</Label>
              <Input value={cityQuery} onChange={(e) => setCityQuery(e.target.value)} placeholder="Start typing…" className="rounded-xl" />
            </div>
            <ScrollArea className="h-40 rounded-xl border border-stone-200">
              <div className="space-y-1 p-2">
                {(cityResults || []).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={cn(
                      "flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-50",
                      pickedCity?.id === c.id && "bg-brand/10 ring-1 ring-brand/40",
                    )}
                    onClick={() => setPickedCity(c)}
                  >
                    <span className="font-medium text-ink">{c.name}</span>
                    <span className="text-xs text-muted-soft">
                      {c.country}
                      {c.region ? ` · ${c.region}` : ""}
                    </span>
                  </button>
                ))}
              </div>
            </ScrollArea>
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
          </div>
          <DialogFooter>
            <Button variant="secondary" type="button" className="rounded-xl" onClick={() => setStopModal(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={busy} className="rounded-xl" onClick={addStopLocal}>
              Add stop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(activityModalStop)} onOpenChange={(o) => !o && setActivityModalStop(null)}>
        <DialogContent className="rounded-[20px] border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Add activity in {activityModalStop?.city?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Search activities…"
              value={activityQuery}
              onChange={(e) => setActivityQuery(e.target.value)}
              className="rounded-xl"
            />
            <ScrollArea className="h-56 rounded-xl border border-stone-200">
              <div className="space-y-2 p-2">
                {(activityResults || []).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="flex w-full flex-col rounded-lg border border-stone-100 bg-input px-3 py-2 text-left hover:border-brand/40"
                    onClick={() => addActivityLocal(a)}
                  >
                    <span className="font-medium text-ink">{a.name}</span>
                    <span className="text-xs text-muted-soft">{formatMoney(a.cost)}</span>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingDeleteStop)}
        onOpenChange={(o) => !o && setPendingDeleteStop(null)}
        title="Remove this stop?"
        description="Activities linked to this stop will be detached when you save."
        confirmLabel="Remove stop"
        loading={busy}
        onConfirm={() => pendingDeleteStop && removeStop(pendingDeleteStop)}
      />
    </div>
  );
}
