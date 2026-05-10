import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { CityCard } from "@/components/common/CityCard.jsx";
import { SkeletonCard } from "@/components/common/SkeletonCard.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";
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
import { useDebounce } from "@/hooks/useDebounce.js";

function costBucket(c) {
  const x = Number(c.costIndex) || 1;
  if (x < 1.3) return "Budget";
  if (x <= 2) return "Mid-range";
  return "Luxury";
}

export default function CitySearch() {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [groupBy, setGroupBy] = useState("none");
  const [openSections, setOpenSections] = useState({});
  const debouncedSearch = useDebounce(search, 300);
  const debouncedCountry = useDebounce(country, 300);
  const debouncedRegion = useDebounce(region, 300);

  const [pickerCity, setPickerCity] = useState(null);
  const [tripId, setTripId] = useState("");
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchCities = useCallback(async () => {
    return unwrap(
      api.get("/cities", {
        params: {
          search: debouncedSearch || undefined,
          country: debouncedCountry || undefined,
          region: debouncedRegion || undefined,
        },
      }),
    );
  }, [debouncedSearch, debouncedCountry, debouncedRegion]);

  const { data: cities, loading } = useFetch(fetchCities, [
    debouncedSearch,
    debouncedCountry,
    debouncedRegion,
  ]);

  const fetchTrips = useCallback(() => unwrap(api.get("/trips")), []);
  const { data: trips } = useFetch(fetchTrips, []);

  const grouped = useMemo(() => {
    const list = cities || [];
    if (groupBy === "none") return { All: list };
    const buckets = {};
    for (const c of list) {
      let key = "Other";
      if (groupBy === "region") key = c.region?.trim() || "No region";
      if (groupBy === "country") key = c.country || "Unknown";
      if (groupBy === "cost") key = costBucket(c);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(c);
    }
    return buckets;
  }, [cities, groupBy]);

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

  async function addStop() {
    if (!pickerCity || !tripId || !arrival || !departure) {
      toast.error("Select trip and dates");
      return;
    }
    setBusy(true);
    try {
      await unwrap(
        api.post(`/trips/${tripId}/stops`, {
          cityId: pickerCity.id,
          arrivalDate: new Date(arrival).toISOString(),
          departureDate: new Date(departure).toISOString(),
        }),
      );
      toast.success(`${pickerCity.name} added to trip`);
      setPickerCity(null);
      setTripId("");
      setArrival("");
      setDeparture("");
    } catch {
      /* toast */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader
        title="City search"
        description="Discover destinations ranked by popularity and cost profile."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="relative md:col-span-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
          <Input
            className="pl-10"
            placeholder="Search cities or countries…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Country filter</Label>
          <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. India" />
        </div>
        <div className="space-y-2">
          <Label>Region filter</Label>
          <Input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. Kanto" />
        </div>
        <div className="space-y-2">
          <Label>Group by</Label>
          <Select value={groupBy} onValueChange={setGroupBy}>
            <SelectTrigger className="rounded-xl border-stone-200 bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="region">Region</SelectItem>
              <SelectItem value="country">Country</SelectItem>
              <SelectItem value="cost">Cost index</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (cities || []).length === 0 ? (
        <EmptyState
          icon={Search}
          title="No cities found"
          description="Adjust filters or try another search."
        />
      ) : groupBy === "none" ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {(cities || []).map((c) => (
            <CityCard key={c.id} city={c} onAdd={() => setPickerCity(c)} />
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
                    {open ? <ChevronDown className="h-5 w-5 text-brand" /> : <ChevronRight className="h-5 w-5 text-brand" />}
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
                      <div className="grid gap-6 p-4 md:grid-cols-2 xl:grid-cols-3">
                        {list.map((c) => (
                          <CityCard key={c.id} city={c} onAdd={() => setPickerCity(c)} />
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

      <Dialog open={Boolean(pickerCity)} onOpenChange={(o) => !o && setPickerCity(null)}>
        <DialogContent className="rounded-[20px] border-stone-200 bg-white">
          <DialogHeader>
            <DialogTitle className="font-display">Add {pickerCity?.name} to a trip</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Select trip</Label>
              <Select value={tripId} onValueChange={setTripId}>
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
            <Button variant="secondary" type="button" className="rounded-xl" onClick={() => setPickerCity(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={busy} className="rounded-xl" onClick={addStop}>
              Add stop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
