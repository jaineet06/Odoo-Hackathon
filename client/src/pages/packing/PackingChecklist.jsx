import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { ConfirmDialog } from "@/components/common/ConfirmDialog.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { PACKING_SIDEBAR } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { cn } from "@/lib/utils.js";

export default function PackingChecklist({ embedded }) {
  const { tripId } = useParams();
  const [tab, setTab] = useState("ALL");
  const [selectedBulk, setSelectedBulk] = useState(() => new Set());
  const [openSubs, setOpenSubs] = useState({});
  const [newSubName, setNewSubName] = useState("");
  const [addingSub, setAddingSub] = useState(false);
  const [draftBySub, setDraftBySub] = useState({});
  const [editSub, setEditSub] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const fetchItems = useCallback(() => unwrap(api.get(`/trips/${tripId}/packing`)), [tripId]);
  const { data: items, loading, refetch } = useFetch(fetchItems, [tripId]);

  const filteredItems = useMemo(() => {
    const list = items || [];
    if (tab === "ALL") return list;
    return list.filter((i) => i.category === tab);
  }, [items, tab]);

  const packedInFilter = useMemo(
    () => filteredItems.filter((i) => i.isPacked).length,
    [filteredItems],
  );

  const sidebarStat = useCallback(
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
      const key = (i.subCategory && i.subCategory.trim()) || "General";
      if (!g[key]) g[key] = [];
      g[key].push(i);
    }
    return g;
  }, [filteredItems]);

  const subKeys = Object.keys(bySubCategory).sort((a, b) => a.localeCompare(b));

  const progress = filteredItems.length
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

  function selectAllInView() {
    setSelectedBulk(new Set(filteredItems.map((i) => i.id)));
  }

  function clearSelection() {
    setSelectedBulk(new Set());
  }

  async function togglePacked(item) {
    try {
      await unwrap(
        api.put(`/trips/${tripId}/packing/${item.id}`, {
          isPacked: !item.isPacked,
        }),
      );
      refetch();
    } catch {
      /* */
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
      refetch();
    } catch {
      /* */
    }
  }

  async function removeItem(item) {
    try {
      await unwrap(api.delete(`/trips/${tripId}/packing/${item.id}`));
      toast.success("Item removed");
      refetch();
    } catch {
      /* */
    }
  }

  async function addItem(subKey) {
    const name = (draftBySub[subKey] || "").trim();
    if (!name) return;
    const category = tab === "ALL" ? "OTHER" : tab;
    try {
      await unwrap(
        api.post(`/trips/${tripId}/packing`, {
          name,
          category,
          subCategory: subKey === "General" ? null : subKey,
        }),
      );
      setDraftBySub((d) => ({ ...d, [subKey]: "" }));
      toast.success("Item added");
      refetch();
    } catch {
      /* */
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
      clearSelection();
      refetch();
    } catch {
      /* */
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
      clearSelection();
      refetch();
    } catch {
      /* */
    }
  }

  async function createSubCategory() {
    const name = newSubName.trim();
    if (!name) return;
    setOpenSubs((o) => ({ ...o, [name]: true }));
    setNewSubName("");
    setAddingSub(false);
    toast.success(`Group “${name}” ready — add items below.`);
  }

  async function confirmReset() {
    setResetting(true);
    try {
      await unwrap(api.post(`/trips/${tripId}/packing/reset`));
      toast.success("Checklist reset");
      setResetOpen(false);
      clearSelection();
      refetch();
    } catch {
      /* */
    } finally {
      setResetting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", embedded ? "" : "")}>
      {!embedded ? (
        <PageHeader title="Packing checklist" description="Organize by category and sub-groups before takeoff." />
      ) : null}

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-56">
          <nav className="space-y-1 rounded-[20px] border border-stone-200 bg-white p-2 shadow-card">
            {PACKING_SIDEBAR.map((row) => {
              const { packed, total } = sidebarStat(row.id);
              const active = tab === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setTab(row.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition",
                    active ? "bg-brand/10 font-semibold text-brand" : "text-muted-soft hover:bg-stone-50",
                  )}
                >
                  <span>
                    <span className="mr-2">{row.emoji}</span>
                    {row.label}
                  </span>
                  <span className="text-xs tabular-nums text-muted-light">
                    {packed}/{total}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-stone-200 bg-white px-4 py-4 shadow-card">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-soft">Progress</p>
              <p className="text-lg font-semibold text-ink">
                {packedInFilter} / {filteredItems.length} packed
                {tab !== "ALL" ? ` · ${tab}` : ""}
              </p>
            </div>
            <div className="h-2 w-full max-w-xs flex-1 overflow-hidden rounded-full bg-stone-100 md:w-48">
              <div
                className="h-full rounded-full bg-brand-light transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <Button variant="secondary" type="button" className="rounded-xl" onClick={() => setResetOpen(true)}>
              Reset all
            </Button>
          </div>

          {selectedBulk.size > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand/30 bg-brand/5 px-4 py-3">
              <span className="text-sm font-medium text-ink">{selectedBulk.size} selected</span>
              <Button size="sm" type="button" className="rounded-xl" onClick={() => handleBulkPacked(true)}>
                Mark packed
              </Button>
              <Button size="sm" type="button" variant="secondary" className="rounded-xl" onClick={() => handleBulkPacked(false)}>
                Mark unpacked
              </Button>
              <Button size="sm" type="button" variant="destructive" className="rounded-xl" onClick={handleBulkDelete}>
                Delete selected
              </Button>
              <Button size="sm" type="button" variant="ghost" onClick={clearSelection}>
                Clear
              </Button>
              <Button size="sm" type="button" variant="outline" className="rounded-xl" onClick={selectAllInView}>
                Select all in view
              </Button>
            </div>
          ) : null}

          <div className="space-y-4">
            {subKeys.map((subKey) => {
              const list = bySubCategory[subKey];
              const open = openSubs[subKey] !== false;
              return (
                <div
                  key={subKey}
                  className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card"
                >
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
                    <span className="flex items-center gap-2 font-medium text-ink">
                      {open ? <ChevronDown className="h-4 w-4 text-brand" /> : <ChevronRight className="h-4 w-4 text-brand" />}
                      {subKey}
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-muted-soft">{list.length}</span>
                    </span>
                  </button>
                  {open ? (
                    <div className="border-t border-stone-100 px-2 py-2">
                      {list.map((item) => (
                        <div
                          key={item.id}
                          className="group flex flex-wrap items-center gap-3 rounded-xl px-2 py-2 hover:bg-stone-50"
                        >
                          <Checkbox
                            checked={selectedBulk.has(item.id)}
                            onCheckedChange={() => toggleBulk(item.id)}
                            aria-label="Select for bulk"
                            className="border-dashed border-stone-400 data-[state=checked]:border-brand"
                          />
                          <button
                            type="button"
                            onClick={() => togglePacked(item)}
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
                              item.isPacked
                                ? "border-brand bg-brand text-white"
                                : "border-stone-300 bg-white text-transparent hover:border-brand",
                            )}
                            aria-label={item.isPacked ? "Packed" : "Not packed"}
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <span
                            className={cn(
                              "min-w-0 flex-1 text-sm",
                              item.isPacked ? "text-muted-light line-through" : "font-medium text-ink",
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
                              className="rounded-full border border-stone-200 bg-input px-2 py-0.5 text-xs text-muted-soft hover:border-brand hover:text-brand"
                              onClick={() => setEditSub(item.id)}
                            >
                              {item.subCategory || "Sub-category"}
                            </button>
                          )}
                          <button
                            type="button"
                            className="opacity-0 transition group-hover:opacity-100"
                            onClick={() => removeItem(item)}
                          >
                            <Trash2 className="h-4 w-4 text-coral" />
                          </button>
                        </div>
                      ))}
                      <div className="mt-2 flex gap-2 px-2 pb-2">
                        <Input
                          placeholder="New item…"
                          className="h-10 flex-1 rounded-xl"
                          value={draftBySub[subKey] || ""}
                          onChange={(e) =>
                            setDraftBySub((d) => ({
                              ...d,
                              [subKey]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") addItem(subKey);
                          }}
                        />
                        <Button type="button" size="sm" className="rounded-xl" onClick={() => addItem(subKey)}>
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/80 p-4">
            {!addingSub ? (
              <Button type="button" variant="ghost" className="rounded-xl" onClick={() => setAddingSub(true)}>
                + Add sub-category group
              </Button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Input
                  placeholder="Group name"
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  className="max-w-xs rounded-xl"
                />
                <Button type="button" className="rounded-xl" onClick={createSubCategory}>
                  Save group
                </Button>
                <Button type="button" variant="secondary" className="rounded-xl" onClick={() => setAddingSub(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset entire checklist?"
        description="Unpacks every item for this trip."
        confirmLabel="Reset"
        loading={resetting}
        onConfirm={confirmReset}
      />
    </div>
  );
}
