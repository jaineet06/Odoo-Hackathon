import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { PACKING_SIDEBAR } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { cn } from "@/lib/utils.js";

const PILLS = PACKING_SIDEBAR.filter((r) => r.id !== "ALL");

export function TripPackingTab({ tripId, active }) {
  const [tab, setTab] = useState("ALL");
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedBulk, setSelectedBulk] = useState(() => new Set());
  const [openSubs, setOpenSubs] = useState({});
  const [draftName, setDraftName] = useState("");
  const [draftSub, setDraftSub] = useState("");
  const [editSub, setEditSub] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const load = useCallback(async () => {
    if (!tripId) return;
    setLoading(true);
    try {
      const list = await unwrap(api.get(`/trips/${tripId}/packing`));
      setItems(list);
    } catch {
      toast.error("Could not load packing list");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    if (active && tripId) load();
  }, [active, tripId, load]);

  const filteredItems = useMemo(() => {
    const list = items || [];
    if (tab === "ALL") return list;
    return list.filter((i) => i.category === tab);
  }, [items, tab]);

  const packedInFilter = useMemo(
    () => filteredItems.filter((i) => i.isPacked).length,
    [filteredItems],
  );

  const pillStat = useCallback(
    (rowId) => {
      const list = items || [];
      const scope = rowId === "ALL" ? list : list.filter((i) => i.category === rowId);
      const packed = scope.filter((i) => i.isPacked).length;
      return { packed, total: scope.length };
    },
    [items],
  );

  const bySubCategory = useMemo(() => {
    const g = {};
    for (const i of filteredItems) {
      const key = (i.subCategory && i.subCategory.trim()) || "Uncategorized";
      if (!g[key]) g[key] = [];
      g[key].push(i);
    }
    return g;
  }, [filteredItems]);

  const subKeys = Object.keys(bySubCategory).sort((a, b) => a.localeCompare(b));

  const progressPct = filteredItems.length
    ? Math.round((packedInFilter / filteredItems.length) * 100)
    : 0;

  function toggleBulk(id) {
    setSelectedBulk((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function togglePacked(item) {
    try {
      await unwrap(
        api.put(`/trips/${tripId}/packing/${item.id}`, {
          isPacked: !item.isPacked,
        }),
      );
      load();
    } catch {
      toast.error("Update failed");
    }
  }

  async function updateSubCategory(item, subCategory) {
    const v = (subCategory || "").trim() || null;
    try {
      await unwrap(
        api.put(`/trips/${tripId}/packing/${item.id}`, {
          subCategory: v,
        }),
      );
      setEditSub(null);
      load();
    } catch {
      toast.error("Update failed");
    }
  }

  async function removeItem(item) {
    try {
      await unwrap(api.delete(`/trips/${tripId}/packing/${item.id}`));
      toast.success("Item removed");
      load();
    } catch {
      toast.error("Delete failed");
    }
  }

  async function addItem() {
    const name = draftName.trim();
    if (!name) return;
    const category = tab === "ALL" ? "OTHER" : tab;
    const subCategory = draftSub.trim() || null;
    const optimistic = {
      id: `tmp-${Date.now()}`,
      tripId: Number(tripId),
      name,
      category,
      subCategory,
      isPacked: false,
    };
    setItems((prev) => [...(prev || []), optimistic]);
    setDraftName("");
    setDraftSub("");
    try {
      const created = await unwrap(
        api.post(`/trips/${tripId}/packing`, {
          name,
          category,
          subCategory,
        }),
      );
      setItems((prev) => (prev || []).map((x) => (x.id === optimistic.id ? created : x)));
    } catch {
      setItems((prev) => (prev || []).filter((x) => x.id !== optimistic.id));
      toast.error("Could not add item");
    }
  }

  async function handleBulkPacked(isPacked) {
    const ids = [...selectedBulk];
    if (!ids.length) return;
    try {
      await unwrap(
        api.post(`/trips/${tripId}/packing/bulk/packed`, {
          ids,
          isPacked,
        }),
      );
      toast.success(isPacked ? "Marked packed" : "Marked unpacked");
      setSelectedBulk(new Set());
      load();
    } catch {
      toast.error("Bulk update failed");
    }
  }

  async function handleBulkDelete() {
    const ids = [...selectedBulk];
    if (!ids.length) return;
    try {
      await unwrap(
        api.post(`/trips/${tripId}/packing/bulk/delete`, {
          ids,
        }),
      );
      toast.success("Items deleted");
      setSelectedBulk(new Set());
      load();
    } catch {
      toast.error("Bulk delete failed");
    }
  }

  async function confirmReset() {
    setResetting(true);
    try {
      await unwrap(api.post(`/trips/${tripId}/packing/reset`));
      toast.success("All items unpacked");
      setResetOpen(false);
      setSelectedBulk(new Set());
      load();
    } catch {
      toast.error("Reset failed");
    } finally {
      setResetting(false);
    }
  }

  if (!active) return null;

  if (loading && !items) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-md rounded-xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="relative pb-24">
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-stone-500">
            {packedInFilter} of {filteredItems.length} items packed
            {tab !== "ALL" ? ` · filtered` : ""}
          </p>
          <div className="mt-2 h-2 max-w-md overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-[#2d6a4f] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="shrink-0 rounded-xl text-[#e76f51] hover:bg-red-50 hover:text-red-700"
          onClick={() => setResetOpen(true)}
        >
          Reset All
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PACKING_SIDEBAR.map((row) => {
          const { packed, total } = pillStat(row.id);
          const isActive = tab === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => setTab(row.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all",
                isActive
                  ? "border-[#2d6a4f] bg-[#f0faf5] text-[#2d6a4f]"
                  : "border-stone-200 bg-white text-stone-600 hover:border-stone-300",
              )}
            >
              <span>{row.emoji}</span>
              {row.label}
              <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs tabular-nums text-stone-600">
                {packed}/{total}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-4">
        {subKeys.map((subKey) => {
          const list = bySubCategory[subKey];
          const open = openSubs[subKey] !== false;
          return (
            <div key={subKey} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <button
                type="button"
                className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-stone-50"
                onClick={() =>
                  setOpenSubs((o) => ({
                    ...o,
                    [subKey]: !open,
                  }))
                }
              >
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {open ? <ChevronDown className="h-4 w-4 text-[#2d6a4f]" /> : <ChevronRight className="h-4 w-4 text-[#2d6a4f]" />}
                  {subKey}
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-bold normal-case text-stone-600">
                    {list.length}
                  </span>
                </span>
              </button>
              {open ? (
                <div className="border-t border-stone-100 px-3 py-2">
                  {list.map((item) => (
                    <div
                      key={item.id}
                      className="group flex flex-wrap items-center gap-3 border-b border-stone-50 py-2 last:border-0"
                    >
                      <Checkbox
                        checked={selectedBulk.has(item.id)}
                        onCheckedChange={() => toggleBulk(item.id)}
                        aria-label="Select for bulk actions"
                        className="border-dashed border-stone-400 data-[state=checked]:border-[#2d6a4f] data-[state=checked]:bg-[#2d6a4f]"
                      />
                      <Checkbox
                        checked={item.isPacked}
                        onCheckedChange={() => togglePacked(item)}
                        aria-label={item.isPacked ? "Packed" : "Mark packed"}
                        className="h-5 w-5 border-stone-300 data-[state=checked]:border-[#2d6a4f] data-[state=checked]:bg-[#2d6a4f]"
                      />
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-sm",
                          item.isPacked ? "text-stone-400 line-through" : "font-medium text-stone-800",
                        )}
                      >
                        {item.name}
                      </span>
                      {editSub === item.id ? (
                        <Input
                          autoFocus
                          className="h-8 max-w-[140px] rounded-lg text-xs"
                          defaultValue={item.subCategory || ""}
                          onBlur={(e) => updateSubCategory(item, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") e.target.blur();
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600 hover:bg-green-50 hover:text-green-800"
                          onClick={() => setEditSub(item.id)}
                        >
                          {item.subCategory || "Subcategory"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="opacity-0 transition group-hover:opacity-100"
                        onClick={() => removeItem(item)}
                      >
                        <Trash2 className="h-4 w-4 text-[#e76f51]" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-stone-50/80 p-4">
        <p className="mb-2 text-xs font-semibold text-stone-500">Add item {tab !== "ALL" ? `· ${PILLS.find((p) => p.id === tab)?.label || tab}` : ""}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            placeholder="Item name"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            className="h-11 flex-1 rounded-xl border-stone-200"
            onKeyDown={(e) => {
              if (e.key === "Enter") addItem();
            }}
          />
          <Input
            placeholder="Subcategory (optional)"
            value={draftSub}
            onChange={(e) => setDraftSub(e.target.value)}
            className="h-11 flex-1 rounded-xl border-stone-200 sm:max-w-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") addItem();
            }}
          />
          <Button type="button" className="h-11 rounded-xl" onClick={addItem}>
            Add
          </Button>
        </div>
      </div>

      {selectedBulk.size > 0 ? (
        <div
          className={cn(
            "fixed bottom-0 right-0 z-50 flex flex-wrap items-center gap-2 border-t border-stone-200 bg-white px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]",
            "left-0 md:left-[272px]",
          )}
        >
          <span className="text-sm font-medium text-stone-800">{selectedBulk.size} selected</span>
          <Button type="button" size="sm" className="rounded-xl" onClick={() => handleBulkPacked(true)}>
            Mark Packed
          </Button>
          <Button type="button" size="sm" variant="secondary" className="rounded-xl" onClick={() => handleBulkPacked(false)}>
            Mark Unpacked
          </Button>
          <Button type="button" size="sm" variant="destructive" className="rounded-xl" onClick={handleBulkDelete}>
            Delete
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedBulk(new Set())}>
            Clear
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all packed items?"
        description="Marks every item as unpacked for this trip."
        confirmLabel="Reset"
        loading={resetting}
        onConfirm={confirmReset}
      />
    </div>
  );
}
