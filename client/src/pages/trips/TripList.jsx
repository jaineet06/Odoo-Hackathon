import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronDown, ChevronRight, Plane, Plus, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { TripCard } from "@/components/common/TripCard.jsx";
import { SkeletonCard } from "@/components/common/SkeletonCard.jsx";
import { EmptyState } from "@/components/common/EmptyState.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Button } from "@/components/ui/button.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { sumTripSpend } from "@/lib/utils.js";

function tripStatus(t) {
  const now = new Date();
  const start = new Date(t.startDate);
  const end = new Date(t.endDate);
  if (end < now) return "Completed";
  if (start <= now && end >= now) return "Ongoing";
  return "Upcoming";
}

function budgetBucket(t) {
  const spend = sumTripSpend(t);
  if (spend < 50000) return "Under ₹50,000";
  if (spend <= 200000) return "₹50,000 — ₹2,00,000";
  return "₹2,00,000+";
}

export default function TripList() {
  const [q, setQ] = useState("");
  const [groupBy, setGroupBy] = useState("none");
  const [openSections, setOpenSections] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTrips = useCallback(() => unwrap(api.get("/trips")), []);
  const { data: trips, loading, refetch } = useFetch(fetchTrips, []);

  const filtered = useMemo(() => {
    const list = trips || [];
    if (!q.trim()) return list;
    return list.filter((t) => t.name.toLowerCase().includes(q.toLowerCase()));
  }, [trips, q]);

  const grouped = useMemo(() => {
    if (groupBy === "none") return { All: filtered };
    if (groupBy === "status") {
      const g = { Upcoming: [], Ongoing: [], Completed: [] };
      for (const t of filtered) {
        g[tripStatus(t)].push(t);
      }
      return g;
    }
    if (groupBy === "month") {
      const g = {};
      for (const t of filtered) {
        const d = new Date(t.startDate);
        const key = `${d.toLocaleString(undefined, {
          month: "long",
          year: "numeric",
        })}`;
        if (!g[key]) g[key] = [];
        g[key].push(t);
      }
      const sortedKeys = Object.keys(g).sort((ka, kb) => {
        const ta = g[ka][0]?.startDate;
        const tb = g[kb][0]?.startDate;
        return new Date(ta) - new Date(tb);
      });
      const ordered = {};
      for (const k of sortedKeys) ordered[k] = g[k];
      return ordered;
    }
    if (groupBy === "budget") {
      const g = { "Under ₹50,000": [], "₹50,000 — ₹2,00,000": [], "₹2,00,000+": [] };
      for (const t of filtered) {
        g[budgetBucket(t)].push(t);
      }
      return g;
    }
    return { All: filtered };
  }, [filtered, groupBy]);

  const sectionKeys = Object.keys(grouped);

  function toggleSection(key) {
    setOpenSections((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : !prev[key],
    }));
  }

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

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await unwrap(api.delete(`/trips/${pendingDelete.id}`));
      toast.success("Trip deleted");
      setPendingDelete(null);
      refetch();
    } catch {
      /* toast handled */
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader
        title="My Trips"
        description="Browse, edit, and manage every adventure."
      >
        <Button asChild>
          <Link to="/trips/create" className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" /> New trip
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-soft" />
          <Input
            className="pl-10"
            placeholder="Search trips by name…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-soft">Group by</span>
          <Select value={groupBy} onValueChange={setGroupBy}>
            <SelectTrigger className="w-[200px] rounded-xl border-stone-200 bg-white text-black">
              <SelectValue placeholder="Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="status">Status</SelectItem>
              <SelectItem value="month">Month</SelectItem>
              <SelectItem value="budget">Budget range</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Plane}
          title={q ? "No matching trips" : "No trips yet"}
          description={
            q
              ? "Try another search term."
              : "Create your first itinerary to see it listed here."
          }
          actionLabel={q ? undefined : "Create trip"}
          onAction={
            q ? undefined : () => (window.location.href = "/trips/create")
          }
        />
      ) : groupBy === "none" ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((t) => (
            <TripCard
              key={t.id}
              trip={t}
              onDelete={() => setPendingDelete(t)}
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
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card"
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-stone-50"
                  onClick={() => toggleSection(key)}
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
                      <div className="grid gap-6 p-4 sm:grid-cols-2 xl:grid-cols-3">
                        {list.map((t) => (
                          <TripCard
                            key={t.id}
                            trip={t}
                            onDelete={() => setPendingDelete(t)}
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Delete this trip?"
        description="This permanently removes stops, activities links, packing items, and notes."
        confirmLabel="Delete trip"
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
